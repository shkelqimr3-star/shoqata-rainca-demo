"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentPortalMember, loginPortalCode, logoutPortal } from "@/lib/member-portal";
import { ensureCommunityTables } from "@/lib/community";
import { prisma } from "@/lib/prisma";

const categories = new Set(["Infrastrukturë","Arsim","Rini & Sport","Humanitare","Komunitet","Kulturë","Tjetër"]);
const field = (form: FormData, key: string) => String(form.get(key) || "").trim();
function validEmail(value: string) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 160; }

export async function portalLogin(form: FormData) {
  let ok = false;
  try { ok = await loginPortalCode(field(form,"code")); } catch { /* do not disclose the reason or log a credential */ }
  redirect(ok?"/portali":"/portali?error=login");
}

export async function portalLogout() {
  try { await logoutPortal(); } catch { /* the browser cookie is still cleared */ }
  redirect("/portali");
}

export async function savePortalContact(form: FormData) {
  const identity = await currentPortalMember();
  if (!identity) redirect("/portali?error=login");
  const email=field(form,"email"),phone=field(form,"phone"),country=field(form,"country");
  if ((email && !validEmail(email)) || phone.length>50 || country.length>80) redirect("/portali?error=contact#kontakti");
  let saved = false;
  try {
    const changed = await prisma.$executeRaw`update v2_portal_accounts set email=${email||null},phone=${phone||null},country=${country||null},contact_updated_at=now()
      where source_index=${identity.account.sourceIndex} and binding=${identity.account.binding} and session_hash=${identity.sessionHash} and code_hash is not null and session_expires>now()`;
    saved = changed === 1;
  } catch { /* keep private values out of logs */ }
  revalidatePath("/portali");
  redirect(saved?"/portali?saved=contact#kontakti":"/portali?error=save#kontakti");
}

export async function submitPortalProposal(form: FormData) {
  const identity = await currentPortalMember();
  if (!identity) redirect("/portali?error=login");
  const title=field(form,"title"),description=field(form,"description"),category=field(form,"category"),location=field(form,"location");
  const email=identity.account.email||"";
  if (!validEmail(email) || title.length<3 || title.length>160 || description.length<30 || description.length>2500 || !categories.has(category) || location.length>180 || form.get("consent")!=="on") redirect("/portali?error=proposal#propozimet");
  let result = "save";
  try {
    if (await ensureCommunityTables()) {
      result = await prisma.$transaction(async tx => {
        const account = await tx.$queryRaw<{source_index:string}[]>`select source_index from v2_portal_accounts where source_index=${identity.account.sourceIndex} and binding=${identity.account.binding} and session_hash=${identity.sessionHash} and code_hash is not null and session_expires>now() for update`;
        if (!account.length) return "login";
        const recent = await tx.$queryRaw<{count:bigint}[]>`select count(*) from v2_portal_proposal_links where source_index=${identity.account.sourceIndex} and binding=${identity.account.binding} and created_at>now()-interval '24 hours'`;
        if (Number(recent[0]?.count||0)>=3) return "limit";
        const id=randomUUID();
        await tx.$executeRaw`insert into v2_proposals (id,full_name,email,phone,title,description,category,location,consent) values (${id},${identity.member.firstName+" "+identity.member.lastName},${email},${identity.account.phone},${title},${description},${category},${location||null},true)`;
        await tx.$executeRaw`insert into v2_portal_proposal_links (proposal_id,source_index,binding) values (${id},${identity.account.sourceIndex},${identity.account.binding})`;
        return "ok";
      });
    }
  } catch { /* do not log personal form values */ }
  revalidatePath("/portali");
  revalidatePath("/admin-v2/komuniteti");
  redirect(result==="ok"?"/portali?saved=proposal#propozimet":"/portali?error="+result+"#propozimet");
}
