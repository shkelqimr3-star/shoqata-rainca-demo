import type { Metadata } from "next";
import Link from "next/link";
import { currentPortalMember } from "@/lib/member-portal";
import { paymentAmount } from "@/lib/membership-years";
import { getV2Events, formatEventDate } from "@/lib/v2-content";
import { prisma } from "@/lib/prisma";
import { portalLogin, portalLogout, savePortalContact, submitPortalProposal } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Portali i anëtarëve", description: "Hapësira personale e anëtarëve të Shoqatës Rainca.", robots: { index: false, follow: false } };
const money = (amount: number) => new Intl.NumberFormat("de-CH",{style:"currency",currency:"CHF"}).format(amount);
const statuses:Record<string,string>={NEW:"I ri",REVIEWING:"Në shqyrtim",ACCEPTED:"Pranuar",REJECTED:"Refuzuar",ARCHIVED:"Arkivuar"};
const errors:Record<string,string>={login:"Kodi nuk u pranua ose portali nuk është i disponueshëm. Kontakto kryesinë për ndihmë.",contact:"Kontrollo formatin dhe gjatësinë e të dhënave.",save:"Ndryshimi nuk u ruajt. Provo përsëri.",proposal:"Plotëso fushat, ruaj një email kontakti dhe prano dërgimin.",limit:"Mund të dërgosh deri në 3 propozime në 24 orë."};

export default async function MemberPortal({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const params=await searchParams;
  const identity=await currentPortalMember();
  const error=typeof params.error==="string"?errors[params.error]:null;
  if (!identity) return <main className="portal-login">
    <div className="portal-login-picture"><div><p>Shoqata Rainca · Që nga viti 2010</p><h1>Afër Raincës.<br/>Kudo që je.</h1><p>Pagesat, aktivitetet dhe kontributi yt në një vend.</p></div></div>
    <section className="portal-login-area"><div className="portal-login-card"><Link className="portal-back" href="/">← Ballina</Link><span className="portal-eyebrow">Hapësira personale</span><h2>Mirë se erdhe.</h2><p>Hyr me kodin tënd personal të lëshuar nga kryesia e Shoqatës.</p>
    {error&&<p role="alert" className="portal-alert">{error}</p>}
    <form action={portalLogin} className="portal-form"><label>Kodi personal<input name="code" type="password" autoComplete="current-password" autoCapitalize="none" spellCheck={false} required maxLength={70} placeholder="Shkruaj ose ngjit kodin"/></label><button className="portal-btn" type="submit">Hyr në portal <span>→</span></button></form>
    <div className="portal-login-help"><strong>Nuk ke ende kod?</strong><p>Kërko akses nga kryesia. Kodi është privat dhe nuk duhet ndarë me persona të tjerë.</p><a href="mailto:info@shoqata-rainca.ch?subject=K%C3%ABrkes%C3%AB%20p%C3%ABr%20akses%20n%C3%AB%20portal">Kontakto Shoqatën ↗</a></div>
    <Link href="/antaret" className="portal-back">Shiko listën publike →</Link></div></section>
  </main>;

  const {member,account,calendar}=identity;
  const years=calendar.publicYears.slice().reverse();
  const entries=years.map(year=>({year,amount:paymentAmount(member,year)}));
  const recorded=entries.filter(item=>item.amount!==null);
  const total=recorded.reduce((sum,item)=>sum+(item.amount??0),0);
  const current=paymentAmount(member,calendar.current);
  const events=await getV2Events().then(items=>items.filter(item=>item.startsAt>=new Date()).slice(0,3)).catch(()=>[]);
  let proposals:{id:string;title:string;status:string;createdAt:Date}[]=[];
  let proposalAvailable=true;
  try { proposals=await prisma.$queryRaw<typeof proposals>`select p.id,p.title,p.status,p.created_at as "createdAt" from v2_proposals p join v2_portal_proposal_links l on l.proposal_id=p.id where l.source_index=${account.sourceIndex} and l.binding=${account.binding} order by p.created_at desc limit 30`; }
  catch { proposalAvailable=false; }
  return <main className="portal-dashboard">
    <div className="portal-shell"><div className="portal-welcome"><div><span className="portal-eyebrow">Portali i anëtarëve</span><h1>Mirë se erdhe, {member.firstName}.</h1><p>Anëtari nr. {member.sourceNo}{member.neighborhood?" · "+member.neighborhood:""}</p></div><form action={portalLogout}><button className="portal-quiet" type="submit">Dil nga llogaria ↗</button></form></div>
    <nav className="portal-tabs" aria-label="Seksionet e portalit"><a href="#pagesat">Pagesat</a><a href="#aktivitetet">Aktivitetet</a><a href="#kontakti">Kontakti</a><a href="#propozimet">Propozimet</a></nav>
    <div className="portal-stats"><article className="portal-stat-primary"><span>Anëtarësia · {calendar.current}</span><strong>{current===null?"—":money(current)}</strong><small>{current===null?"Ende pa regjistrim":current>0?"Pagesë e regjistruar":"Zero e regjistruar"}</small></article><article><span>Kontribute të regjistruara</span><strong>{recorded.length?money(total):"—"}</strong><small>{years.at(-1)}–{years[0]} · sipas listës</small></article><article><span>Vite me pagesë pozitive</span><strong>{entries.filter(item=>(item.amount??0)>0).length}</strong><small>Nga historiku i disponueshëm</small></article></div>
    <div className="portal-content-grid"><section className="portal-panel" id="pagesat"><div className="portal-panel-head"><div><span className="portal-eyebrow">Financat personale</span><h2>Historiku i pagesave</h2></div><Link href="/portali/pasqyra" className="portal-quiet">Pasqyra / PDF ↗</Link></div><div className="portal-table-scroll"><table className="portal-table"><thead><tr><th>Viti</th><th>Statusi</th><th>Shuma</th></tr></thead><tbody>{entries.map(({year,amount})=><tr key={year}><td>{year}{year===calendar.current&&<small> · aktual</small>}</td><td><span className={"portal-payment "+(amount!==null&&amount>0?"portal-paid":"")}>{amount===null?"Pa regjistrim":amount>0?"E regjistruar":"Zero e regjistruar"}</span></td><td>{amount===null?"—":money(amount)}</td></tr>)}</tbody></table></div><p className="portal-note">Pasqyra tregon shumat e regjistruara në listën e Shoqatës. Nuk zëvendëson konfirmim bankar apo vërtetim zyrtar të nënshkruar.</p><Link className="portal-link" href="/#anetaresia">Mënyrat e pagesës →</Link></section>
    <section className="portal-panel" id="aktivitetet"><div className="portal-panel-head"><div><span className="portal-eyebrow">Kalendari</span><h2>Aktivitetet e ardhshme</h2></div></div>{events.length?<div className="portal-events">{events.map(event=><article key={event.id}><time>{formatEventDate(event.startsAt)}</time><h3>{event.title}</h3><p>{event.location}</p><Link href={"/eventet#event-"+event.id}>Detajet →</Link></article>)}</div>:<div className="portal-empty"><strong>Nuk ka evente të ardhshme të publikuara.</strong><p>Datat e reja do të shfaqen këtu pas publikimit.</p></div>}<Link className="portal-link" href="/eventet">Shiko kalendarin →</Link><hr/><Link className="portal-link" href="/projektet">Projektet e Shoqatës →</Link></section>
    <section className="portal-panel" id="kontakti"><div className="portal-panel-head"><div><span className="portal-eyebrow">Profili yt</span><h2>Të dhënat e kontaktit</h2></div></div><p>Vetëm ti dhe kryesia mund t'i shihni këto kontakte në portal. Ato nuk shfaqen te lista publike dhe nuk verifikohen automatikisht.</p>{params.saved==="contact"&&<p role="status" className="portal-success">Kontakti u përditësua.</p>}{error&&["contact","save"].includes(String(params.error))&&<p role="alert" className="portal-alert">{error}</p>}<form action={savePortalContact} className="portal-form"><label>Email<input name="email" type="email" defaultValue={account.email||""} maxLength={160} autoComplete="email"/></label><label>Telefoni<input name="phone" type="tel" defaultValue={account.phone||""} maxLength={50} autoComplete="tel"/></label><label>Shteti ku jeton<input name="country" defaultValue={account.country||""} maxLength={80} autoComplete="country-name" placeholder="p.sh. Zvicër"/></label><button type="submit" className="portal-btn">Ruaj kontaktin</button></form><p className="portal-note">Për korrigjimin e emrit ose pagesave, kontakto kryesinë.</p></section>
    <section className="portal-panel" id="propozimet"><div className="portal-panel-head"><div><span className="portal-eyebrow">Komuniteti</span><h2>Ide për Raincën</h2></div></div><p>Dërgo një propozim drejtpërdrejt te paneli i kryesisë dhe ndiq statusin.</p>{params.saved==="proposal"&&<p role="status" className="portal-success">Propozimi u dërgua.</p>}{error&&["proposal","limit","save"].includes(String(params.error))&&<p role="alert" className="portal-alert">{error}</p>}
    {!account.email?<div className="portal-empty">Për të dërguar një propozim, <a href="#kontakti">ruaj fillimisht emailin tënd.</a></div>:<form action={submitPortalProposal} className="portal-form"><label>Titulli<input name="title" required minLength={3} maxLength={160}/></label><label>Kategoria<select name="category">{["Infrastrukturë","Arsim","Rini & Sport","Humanitare","Komunitet","Kulturë","Tjetër"].map(category=><option key={category}>{category}</option>)}</select></label><label>Vendndodhja (opsionale)<input name="location" maxLength={180}/></label><label>Përshkrimi<textarea name="description" rows={4} minLength={30} maxLength={2500} required/></label><label className="portal-check"><input name="consent" type="checkbox" required/>Dërgoja propozimin dhe kontaktin tim kryesisë për shqyrtim.</label><button className="portal-btn" type="submit">Dërgo propozimin</button></form>}
    <h3 className="portal-subheading">Propozimet e mia</h3>{proposals.length?<ul className="portal-proposal-list">{proposals.map(p=><li key={p.id}><div><strong>{p.title}</strong><small>{p.createdAt.toLocaleDateString("de-CH",{timeZone:"Europe/Zurich"})}</small></div><span>{statuses[p.status]||p.status}</span></li>)}</ul>:<p className="portal-note">{proposalAvailable?"Ende nuk ke propozime të regjistruara.":"Historiku i propozimeve nuk është i disponueshëm ende."}</p>}</section></div>
    <div className="portal-support"><div><strong>Ke nevojë për ndihmë?</strong><p>Kontakto Shoqatën Rainca për akses ose korrigjime.</p></div><a className="portal-quiet" href="mailto:info@shoqata-rainca.ch">Shkruaj kryesisë ↗</a></div>
    </div></main>;
}
