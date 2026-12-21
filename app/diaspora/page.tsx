import type { Metadata } from "next";
import Link from "next/link";
import DiasporaMap from "@/components/DiasporaMap";
import { getPublicDiaspora } from "@/lib/diaspora";
import { MIN_GROUP_SIZE } from "@/lib/diaspora-data";
import "./diaspora.css";

export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Diaspora",description:"Harta interaktive dhe statistikat anonime të komunitetit të Shoqatës Rainca.",alternates:{canonical:"/diaspora"}};
export default async function DiasporaPage(){
  const data=await getPublicDiaspora();
  return <main className="diaspora-page">
    <section className="diaspora-hero"><div className="premium-shell"><div><span className="diaspora-eyebrow">Shoqata Rainca · Diaspora</span><h1>Nga Rainca,<br/>nëpër botë.</h1><p>Një komunitet që ruan lidhjen me vendlindjen kudo që jeton. Zbulo shpërndarjen e anëtarëve në hartë.</p><Link className="diaspora-action" href="/portali#diaspora">Plotëso vendbanimin tënd →</Link></div><div className="diaspora-hero-photo" role="img" aria-label="Pamje origjinale e Raincës"/></div></section>
    <div className="premium-shell diaspora-main"><div className="diaspora-stats"><article><span>Anëtarë në listën aktive</span><strong>{data.activeMembers}</strong><small>Lista aktuale e Shoqatës</small></article><article><span>Anëtarë të përfaqësuar në hartë</span><strong>{data.represented||"—"}</strong><small>{data.represented?Math.round(data.represented/Math.max(1,data.activeMembers)*100)+"% e listës aktive":"Ende pa statistikë të publikuar"}</small></article><article><span>Shtete të publikuara</span><strong>{data.countryCount||"—"}</strong><small>Vetëm grupet e verifikuara</small></article><article><span>Qytete të publikuara</span><strong>{data.cityCount||"—"}</strong><small>Pa adresa ose emra</small></article></div>
    <DiasporaMap data={data}/>
    <section className="diaspora-info"><div><h2>Si plotësohet harta?</h2><p>Çdo anëtar mund të deklarojë shtetin dhe qytetin në portal. Kryesia verifikon të dhënat. Për ruajtjen e privatësisë, shfaqim vetëm statistika të grupeve prej të paktën {MIN_GROUP_SIZE} anëtarësh që kanë pranuar përfshirjen.</p><p>“—” dhe shtetet e pangjyrosura nuk nënkuptojnë zero anëtarë. Harta përfshin vetëm anëtarësinë e dokumentuar, jo të gjithë diasporën e Raincës.</p></div><Link href="/portali#diaspora" className="diaspora-action">Hyr në portal →</Link></section></div>
  </main>;
}
