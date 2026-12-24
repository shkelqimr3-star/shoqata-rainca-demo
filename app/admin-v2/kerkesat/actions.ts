"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { memberBinding } from "@/lib/portal-crypto";
import { formText } from "@/lib/request-protection";
import { isV2Admin } from "@/lib/v2-auth";
import { readV2Members } from "@/lib/v2-members";
import { normalizedMemberName, registerV2Member, rosterWrite, validMemberNames } from "@/lib/v2-roster-write";

const path = "/admin-v2/kerkesat";

export async function reviewApplication(form: FormData) {
  if (!(await isV2Admin())) redirect("/admin-v2");
  const id = formText(form, "id");
  const intent = formText(form, "intent");
  const firstName = formText(form, "firstName");
  const lastName = formText(form, "lastName");
  const selectedMember = formText(form, "sourceIndex");
  if (!id || id.length > 128 || !["review", "decline", "link", "create"].includes(intent)) redirect(path);

  const error = await rosterWrite(async tx => {
    await tx.$queryRaw`select id from "MembershipApplication" where id = ${id} for update`;
    const application = await tx.membershipApplication.findUnique({ where: { id } });
    if (!application) return "missing";
    if (application.memberSourceIndex) return undefined;

    if (intent === "review" || intent === "decline") {
      await tx.membershipApplication.update({ where: { id }, data: { status: intent === "review" ? "REVIEWING" : "DECLINED" } });
      return undefined;
    }

    const { members, databaseMode } = await readV2Members(tx);
    if (!databaseMode) return "database";
    const email = application.email.trim().toLowerCase();
    const [linked] = await tx.$queryRaw<{ sourceIndex: string }[]>`
      select "memberSourceIndex" as "sourceIndex" from "MembershipApplication"
      where id <> ${id} and lower(btrim(email)) = ${email} and "memberSourceIndex" is not null
      order by "updatedAt" desc limit 1
    `;
    const [portal] = await tx.$queryRaw<{ present: boolean }[]>`
      select to_regclass('v2_portal_accounts') is not null as present
    `;
    const accounts = portal?.present ? await tx.$queryRaw<{ sourceIndex: string; binding: string }[]>`
      select source_index as "sourceIndex", binding from v2_portal_accounts where lower(btrim(email)) = ${email}
    ` : [];
    const matchesByEmail = new Set(accounts.filter(account => members.some(member =>
      String(member.sourceIndex) === account.sourceIndex && memberBinding(member) === account.binding
    )).map(account => account.sourceIndex));
    if (linked) matchesByEmail.add(linked.sourceIndex);

    let sourceIndex = selectedMember;
    if (intent === "create") {
      if (!validMemberNames(firstName, lastName)) return "name";
      const fullName = normalizedMemberName(application.fullName);
      if (matchesByEmail.size || members.some(member =>
        normalizedMemberName(`${member.firstName} ${member.lastName}`) === fullName
      )) return "duplicate";

      const result = await registerV2Member(tx, firstName, lastName, null);
      if ("error" in result) return result.error;
      sourceIndex = String(result.sourceIndex);
    } else {
      if (!members.some(member => String(member.sourceIndex) === sourceIndex && !member.archived)) return "member";
      if (matchesByEmail.size && !matchesByEmail.has(sourceIndex)) return "duplicate";
    }

    await tx.membershipApplication.update({
      where: { id }, data: { status: "APPROVED", memberSourceIndex: sourceIndex }
    });
  }).catch(() => "database");

  if (error) redirect(`${path}?id=${encodeURIComponent(id)}&error=${error}`);
  for (const route of [path, "/admin", "/admin-v2", "/admin-v2/antaret", "/antaret", "/", "/transparenca"]) {
    revalidatePath(route);
  }
  redirect(`${path}?id=${encodeURIComponent(id)}&saved=1`);
}
