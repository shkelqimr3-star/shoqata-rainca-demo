"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentPortalMember } from "@/lib/member-portal";
import { initializeDiaspora } from "@/lib/diaspora";
import { normalizeCity, validCountry, validCity } from "@/lib/diaspora-data";
import { prisma } from "@/lib/prisma";

export async function saveDiasporaLocation(form:FormData){
  const identity=await currentPortalMember();
  if(!identity)redirect("/portali?error=login");
  const code=String(form.get("countryCode")||"").trim().toUpperCase();
  const city=normalizeCity(String(form.get("city")||""));
  const consent=form.get("consent")==="on";
  if((code&&!validCountry(code))||!validCity(city)||(!code&&city))redirect("/portali?diaspora=invalid#diaspora");
  let saved=false;
  try{
    if(await initializeDiaspora()){
      saved=await prisma.$transaction(async tx=>{
        const authorized=await tx.$queryRaw<{source_index:string}[]>`select source_index from v2_portal_accounts where source_index=${identity.account.sourceIndex} and binding=${identity.account.binding} and session_hash=${identity.sessionHash} and code_hash is not null and session_expires>now() for update`;
        if(!authorized.length)return false;
        if(!code){await tx.$executeRaw`delete from v2_diaspora_locations where source_index=${identity.account.sourceIndex} and binding=${identity.account.binding}`;return true;}
        await tx.$executeRaw`insert into v2_diaspora_locations (source_index,binding,country_code,city,consent,verified,revision)
        values (${identity.account.sourceIndex},${identity.account.binding},${code},${city||null},${consent},false,${randomUUID()})
        on conflict (source_index) do update set binding=excluded.binding,country_code=excluded.country_code,city=excluded.city,consent=excluded.consent,
        verified=case when v2_diaspora_locations.binding=excluded.binding and v2_diaspora_locations.country_code=excluded.country_code and v2_diaspora_locations.city is not distinct from excluded.city and v2_diaspora_locations.consent=excluded.consent then v2_diaspora_locations.verified else false end,
        revision=excluded.revision,updated_at=now()`;
        return true;
      });
    }
  }catch{}
  revalidatePath("/diaspora");revalidatePath("/admin-v2/diaspora");revalidatePath("/portali");
  redirect("/portali?diaspora="+(saved?"saved":"error")+"#diaspora");
}
