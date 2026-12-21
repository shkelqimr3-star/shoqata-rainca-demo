import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { isV2Admin } from "@/lib/v2-auth";
import { getV2Members } from "@/lib/v2-members";
import { initializePortal, listPortalAccounts, portalConfigured } from "@/lib/member-portal";
import { memberBinding } from "@/lib/portal-crypto";
import { IssueAccessForm, RevokeAccessForm } from "@/components/admin/PortalAccessForms";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Administrimi i portalit", robots: { index: false, follow: false } };

export default async function PortalAdmin() {
  if (!(await isV2Admin())) redirect("/admin-v2");
  const { members, databaseMode } = await getV2Members();
  let ready = false;
  let accounts: Awaited<ReturnType<typeof listPortalAccounts>> = [];
  if (portalConfigured() && databaseMode) {
    try { ready = await initializePortal(); if (ready) accounts = await listPortalAccounts(); } catch { ready = false; }
  }
  const eligible = members.filter(m=>!m.archived);
  const active = accounts.filter(a=>a.active && eligible.some(m=>String(m.sourceIndex)===a.sourceIndex && memberBinding(m)===a.binding));
  return <main className="admin-v2 portal-admin"><div className="shell">
    <div className="admin-v2-topbar"><div><span className="eyebrow">ADMIN · SHOQATA RAINCA</span><h1>Portali i anëtarëve</h1></div><div className="admin-v2-actions"><Link href="/admin-v2">Pagesat</Link><Link href="/admin-v2/antaret">Anëtarët</Link><Link href="/admin-v2/komuniteti">Komuniteti</Link><Link href="/portali">Shiko portalin</Link></div></div>
    <div className="admin-v2-stats"><article><span>Anëtarë aktivë</span><strong>{eligible.length}</strong></article><article><span>Me akses aktiv</span><strong>{ready?active.length:"—"}</strong></article><article><span>Sistemi</span><strong>{ready?"LIVE":"OFF"}</strong><small>{ready?"Kodet ruhen të mbrojtura":"Nuk lejohen lëshime"}</small></article></div>
    {!ready?<div className="admin-v2-alert">Portali nuk është i konfiguruar për lëshim kodesh në këtë mjedis, ose databaza nuk është e arritshme.</div>:<>
    <div className="portal-admin-grid"><section className="admin-v2-card"><h2>Lësho akses personal</h2><p>Anëtari e përdor kodin në çdo hyrje të re. Kodi nuk mund të rikthehet nga sistemi. Nëse humbet, lësho një kod të ri.</p><IssueAccessForm members={eligible.map(m=>({id:String(m.sourceIndex),label:m.sourceNo+". "+m.firstName+" "+m.lastName,activeCode:accounts.some(a=>a.sourceIndex===String(m.sourceIndex)&&a.active)}))}/></section>
    <section className="admin-v2-card"><h2>Si funksionon?</h2><ol className="portal-steps"><li>Verifiko anëtarin dhe zgjidhe në listë.</li><li>Krijo kodin dhe ia përcill vetëm atij personi.</li><li>Anëtari hyn te <Link href="/portali">Portali</Link> me kodin e vet.</li><li>Çaktivizo ose zëvendëso kodin nëse humbet ose dyshohet se është shpërndarë.</li></ol><p>Kontaktet janë deklarime të anëtarëve, jo email-e ose numra të verifikuar automatikisht.</p></section></div>
    <section className="admin-v2-card portal-admin-list"><h2>Llogaritë e lëshuara</h2>{!accounts.length?<p>Ende nuk është lëshuar asnjë kod.</p>:<div className="portal-table-scroll"><table className="portal-table"><thead><tr><th>Anëtari</th><th>Statusi</th><th>Kontakti privat</th><th>Lëshuar</th><th>Hyrja e fundit</th><th>Veprimi</th></tr></thead><tbody>{accounts.map(a=>{const m=eligible.find(m=>String(m.sourceIndex)===a.sourceIndex);const matches=m&&memberBinding(m)===a.binding;const state=a.active&&matches?"Aktiv":a.active?"Kërkon verifikim":"Çaktivizuar";return <tr key={a.sourceIndex}><td>{matches?m.firstName+" "+m.lastName:"ID "+a.sourceIndex}</td><td>{state}</td><td>{matches?<>{a.email||"—"}<br/>{a.phone||"—"}{a.country&&<><br/>{a.country}</>}</>:"—"}</td><td>{a.issuedAt.toLocaleDateString("de-CH",{timeZone:"Europe/Zurich"})}</td><td>{a.lastLogin?.toLocaleDateString("de-CH",{timeZone:"Europe/Zurich"})||"—"}</td><td>{a.active&&<RevokeAccessForm id={a.sourceIndex}/>}</td></tr>})}</tbody></table></div>}</section>
    </>}
  </div></main>;
}
