"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isV2Admin } from "@/lib/v2-auth";
import { portalConfigured } from "@/lib/member-portal";
import { getV2Members } from "@/lib/v2-members";
import { memberBinding } from "@/lib/portal-crypto";
import { initializeDiaspora } from "@/lib/diaspora";
import { normalizeCity, validCountry, validCity } from "@/lib/diaspora-data";
import { prisma } from "@/lib/prisma";

async function adminMember(form:FormData){
  if(!(await isV2Admin()))redirect("/admin-v2");
  if(!portalConfigured())redirect("/admin-v2/diaspora?error=database");
  const id=String(form.get("sourceIndex")||"");
  const {members,databaseMode}=await getV2Members();
  const member=databaseMode&&members.find(m=>String(m.sourceIndex)===id&&!m.archived);
  if(!member)redirect("/admin-v2/diaspora?error=member");
  return {id,binding:memberBinding(member)};
}
function done(result:string){
  revalidatePath("/diaspora");revalidatePath("/admin-v2/diaspora");revalidatePath("/portali");
  redirect("/admin-v2/diaspora?"+result);
}
export async function saveAdminLocation(form:FormData){
  const {id,binding}=await adminMember(form);
  const code=String(form.get("countryCode")||"").trim().toUpperCase();
  const city=normalizeCity(String(form.get("city")||""));
  const consent=form.get("consent")==="on";
  if(!validCountry(code)||!validCity(city)||form.get("confirmed")!=="on")redirect("/admin-v2/diaspora?error=validation");
  let saved=false;
  try{
    if(await initializeDiaspora()){
      await prisma.$executeRaw`insert into v2_diaspora_locations (source_index,binding,country_code,city,consent,verified,revision) values (${id},${binding},${code},${city||null},${consent},true,${randomUUID()})
      on conflict (source_index) do update set binding=excluded.binding,country_code=excluded.country_code,city=excluded.city,consent=excluded.consent,verified=true,revision=excluded.revision,updated_at=now()`;
      saved=true;
    }
  }catch{}
  done(saved?"saved=1":"error=database");
}
export async function verifyAdminLocation(form:FormData){
  const {id,binding}=await adminMember(form);
  const revision=String(form.get("revision")||"");
  if(form.get("confirmed")!=="on")redirect("/admin-v2/diaspora?error=validation");
  let saved=false;
  try{
    const result=await prisma.$executeRaw`update v2_diaspora_locations set verified=true,revision=${randomUUID()},updated_at=now() where source_index=${id} and binding=${binding} and revision=${revision}`;
    saved=result===1;
  }catch{}
  done(saved?"saved=1":"error=stale");
}
export async function hideAdminLocation(form:FormData){
  const {id,binding}=await adminMember(form);
  const revision=String(form.get("revision")||"");
  let saved=false;
  try{
    const result=await prisma.$executeRaw`update v2_diaspora_locations set verified=false,consent=false,revision=${randomUUID()},updated_at=now() where source_index=${id} and binding=${binding} and revision=${revision}`;
    saved=result===1;
  }catch{}
  done(saved?"saved=1":"error=stale");
}
