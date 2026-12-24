import { databaseUrl } from "@/lib/runtime-config";
import { prisma } from "@/lib/prisma";
import { getV2Members } from "@/lib/v2-members";
import { memberBinding } from "@/lib/portal-crypto";
import { aggregateDiaspora, type DiasporaRow } from "@/lib/diaspora-data";
import { portalConfigured } from "@/lib/member-portal";

export async function initializeDiaspora() {
  if(!portalConfigured()) return false;
  await prisma.$transaction(async tx=>{
    await tx.$queryRaw`select pg_advisory_xact_lock(183761031)::text`;
    await tx.$executeRaw`create table if not exists v2_diaspora_locations (
      source_index text primary key, binding text not null, country_code text not null,
      city text, consent boolean not null default false, verified boolean not null default false,
      revision text not null, updated_at timestamptz not null default now()
    )`;
  });
  return true;
}
async function tableExists() {
  if(!databaseUrl) return false;
  const rows=await prisma.$queryRaw<{exists:boolean}[]>`select to_regclass('v2_diaspora_locations') is not null as exists`;
  return Boolean(rows[0]?.exists);
}
export async function readDiasporaRows(){
  if(!(await tableExists())) return [] as DiasporaRow[];
  return prisma.$queryRaw<DiasporaRow[]>`select source_index as "sourceIndex", binding, country_code as "countryCode",city,consent,verified,revision,updated_at as "updatedAt" from v2_diaspora_locations order by updated_at desc`;
}
export async function readOwnDiaspora(sourceIndex:string,binding:string){
  try{
    if(!(await tableExists()))return null;
    return (await prisma.$queryRaw<DiasporaRow[]>`select source_index as "sourceIndex",binding,country_code as "countryCode",city,consent,verified,revision,updated_at as "updatedAt" from v2_diaspora_locations where source_index=${sourceIndex} and binding=${binding}`)[0]??null;
  }catch{return null;}
}
export async function getPublicDiaspora(){
  const {members,databaseMode}=await getV2Members();
  const active=members.filter(m=>!m.archived);
  const identities=new Map(active.map(m=>[String(m.sourceIndex),memberBinding(m)]));
  // The static fallback is never used to authorize private geographic records.
  let rows:DiasporaRow[]=[];
  if(databaseMode){try{rows=await readDiasporaRows();}catch{}}
  return aggregateDiaspora(rows,identities,active.length);
}
