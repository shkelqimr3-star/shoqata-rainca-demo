import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isV2Admin } from "@/lib/v2-auth";
import { getV2Members } from "@/lib/v2-members";
import { memberBinding } from "@/lib/portal-crypto";
import { initializeDiaspora,readDiasporaRows } from "@/lib/diaspora";
import { countryOptions,countryName,aggregateDiaspora,MIN_GROUP_SIZE } from "@/lib/diaspora-data";
import { saveAdminLocation,verifyAdminLocation,hideAdminLocation } from "./actions";
import "../../diaspora/diaspora.css";

export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Admin · Diaspora",robots:{index:false,follow:false}};
export default async function DiasporaAdmin({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
  if(!(await isV2Admin()))redirect("/admin-v2");
  const params=await searchParams,{members,databaseMode}=await getV2Members(),active=members.filter(m=>!m.archived);
  let ready=false,rows:Awaited<ReturnType<typeof readDiasporaRows>>=[];
  if(databaseMode){try{ready=await initializeDiaspora();if(ready)rows=await readDiasporaRows();}catch{ready=false;}}
  const identities=new Map(active.map(m=>[String(m.sourceIndex),memberBinding(m)]));
  const names=new Map(active.map(m=>[String(m.sourceIndex),m.sourceNo+". "+m.firstName+" "+m.lastName]));
  const valid=rows.filter(row=>identities.get(row.sourceIndex)===row.binding);
  const aggregates=aggregateDiaspora(valid,identities,active.length);
  const pending=valid.filter(r=>!r.verified);
  const approved=valid.filter(r=>r.verified);
  return <main className="admin-v2 diaspora-admin"><div className="shell">
    <div className="admin-v2-topbar"><div><span className="eyebrow">Admin · Shoqata Rainca</span><h1>Harta e diasporës</h1></div><div className="admin-v2-actions"><Link href="/admin-v2">Pagesat</Link><Link href="/admin-v2/antaret">Anëtarët</Link><Link href="/admin-v2/portali">Portali</Link><Link href="/diaspora">Harta publike ↗</Link></div></div>
    <div className="admin-v2-stats"><article><span>Vendbanime të regjistruara</span><strong>{ready?valid.length:"—"}</strong></article><article><span>Në pritje të verifikimit</span><strong>{ready?pending.length:"—"}</strong></article><article><span>Me leje për statistika, të verifikuara</span><strong>{ready?approved.filter(r=>r.consent).length:"—"}</strong></article><article><span>Shtete të publikuara</span><strong>{ready?aggregates.countryCount:"—"}</strong></article></div>
    {params.saved==="1"&&<div className="admin-v2-success">Ndryshimi u ruajt.</div>}{params.error&&<div className="admin-v2-alert">Ndryshimi nuk u ruajt. {params.error==="stale"?"Të dhënat kanë ndryshuar, kontrolloji përsëri.":"Kontrollo verifikimin dhe fushat."}</div>}
    {!ready?<div className="admin-v2-alert">Databaza nuk është aktive në këtë mjedis, ose nuk është e arritshme.</div>:<>
    <div className="diaspora-admin-grid"><section className="admin-v2-card"><h2>Regjistro vendbanimin</h2><p>Regjistro vetëm të dhëna që i ka konfirmuar anëtari. Një anëtar numërohet vetëm një herë.</p><form className="portal-form" action={saveAdminLocation}><label>Anëtari<select name="sourceIndex" defaultValue="" required><option value="" disabled>Zgjidh anëtarin…</option>{active.map(m=><option key={m.sourceIndex} value={m.sourceIndex}>{names.get(String(m.sourceIndex))}{valid.some(r=>r.sourceIndex===String(m.sourceIndex))?" · i regjistruar":""}</option>)}</select></label><label>Shteti<select name="countryCode" defaultValue="" required><option value="" disabled>Zgjidh shtetin…</option>{countryOptions.map(c=><option value={c.code} key={c.code}>{c.label}</option>)}</select></label><label>Qyteti (opsional)<input name="city" maxLength={100} placeholder="p.sh. Zürich"/></label><label className="portal-check"><input type="checkbox" name="confirmed" required/>I kam verifikuar të dhënat me anëtarin.</label><label className="portal-check"><input type="checkbox" name="consent"/>Anëtari ka pranuar që të përdoren në statistikat anonime publike.</label><button className="portal-btn" type="submit">Ruaj vendbanimin</button></form></section>
    <section className="admin-v2-card"><h2>Rregullat e publikimit</h2><p>Vetëm anëtarët aktivë, me të dhëna të verifikuara dhe me pëlqim, përfshihen në hartë. Shtetet dhe qytetet publikohen vetëm kur grupi përkatës ka së paku {MIN_GROUP_SIZE} anëtarë. Emrat, adresat dhe kontaktet nuk dalin nga paneli privat.</p><p>Për të korrigjuar vendbanimin, zgjidh anëtarin dhe ruaj informacionin e ri. Nëse anëtari ndryshon të dhënat në portal, ato kthehen në pritje të verifikimit.</p><p>Rreshtat që nuk përputhen më me identitetin e anëtarit nuk shfaqen në hartë.</p></section></div>
    <section className="admin-v2-card"><h2>Në pritje të verifikimit · {pending.length}</h2><div className="diaspora-review-list">{pending.length?pending.map(row=><article className="diaspora-review-card" key={row.sourceIndex}><header><h3>{names.get(row.sourceIndex)}</h3><span className="diaspora-review-status">Në pritje</span></header><p>{countryName(row.countryCode)}{row.city?" · "+row.city:""} · {row.consent?"Me pëlqim":"Pa pëlqim për publikim"}</p><div className="diaspora-review-actions"><form action={verifyAdminLocation}><input type="hidden" name="sourceIndex" value={row.sourceIndex}/><input type="hidden" name="revision" value={row.revision}/><label><input type="checkbox" name="confirmed" required/>Verifikuar me anëtarin</label><button type="submit">Verifiko</button></form></div></article>):<p>Ende nuk ka kërkesa për verifikim.</p>}</div></section>
    <section className="admin-v2-card" style={{marginTop:18}}><h2>Vendbanimet e verifikuara · {approved.length}</h2><div className="diaspora-review-list">{approved.length?approved.map(row=><article className="diaspora-review-card" key={row.sourceIndex}><header><h3>{names.get(row.sourceIndex)}</h3><span className={"diaspora-review-status "+(row.consent?"good":"")}>{row.consent?"Me pëlqim":"Privat"}</span></header><p>{countryName(row.countryCode)}{row.city?" · "+row.city:""}</p><div className="diaspora-review-actions"><form action={hideAdminLocation}><input type="hidden" name="sourceIndex" value={row.sourceIndex}/><input type="hidden" name="revision" value={row.revision}/><button type="submit">Hiq nga statistikat</button></form></div></article>):<p>Ende nuk ka vendbanime të verifikuara.</p>}</div></section>
    </>}
  </div></main>;
}
