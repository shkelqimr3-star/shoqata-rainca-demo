import type { Metadata } from "next";
import Link from "next/link";
import HistoricalRainca from "@/components/HistoricalRainca";
import PageHero from "@/components/PageHero";
import { getV2Projects } from "@/lib/v2-content";
import { publicArchiveProjects } from "@/lib/public-project-archive";
import { getCommunityHistory } from "@/lib/community";
import { associationYear } from "@/lib/membership-years";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Rreth Shoqatës", description: "Historia, misioni dhe veprimtaria e Shoqatës Rainca, e themeluar më 23 maj 2010." };

const commitments = [
  ["01", "Solidariteti", "Ndihmë për familjet në nevojë, përkrahje për jetimët dhe reagim në periudha të vështira."],
  ["02", "Arsimi", "Mbështetje për nxënësit, studentët dhe kushtet që u krijojnë mundësi të rinjve."],
  ["03", "Komuniteti", "Mirëmbajtje, infrastrukturë dhe aktivitete kulturore e sportive që bashkojnë Raincën."]
];

export default async function AboutAssociationPage() {
  const [projectRows, history] = await Promise.all([getV2Projects(), getCommunityHistory()]);
  const projects = publicArchiveProjects(projectRows);
  const currentYear = associationYear();
  return <main>
    <PageHero eyebrow="SHOQATA RAINCA · QË NGA VITI 2010" title="Rrënjë në Raincë. Zemër në diasporë." description="Një shoqatë e pavarur, politikisht dhe konfesionalisht neutrale, e krijuar për ta kthyer lidhjen me vendlindjen në veprim konkret." action={{ href: "#historiku", label: `Historiku 2010–${currentYear}` }}/>
    <section className="premium-story-section">
      <div className="premium-shell premium-story-grid" data-reveal>
        <div><span className="premium-eyebrow">THEMELIMI</span><h2>23 maj 2010,<br/>Regensdorf.</h2></div>
        <div><p className="story-lead">Shoqata Rainca u themelua në Regensdorf të Zürichut nga bashkëvendas të bashkuar rreth një qëllimi: mirëqenia e banorëve dhe zhvillimi i fshatit Raincë.</p><p>E mbështetur në kontributet vullnetare, ajo ka përkrahur nisma humanitare, arsimore, shëndetësore, kulturore, sportive dhe infrastrukturore.</p><aside>Sipas statutit, themelimi pasoi projektin “Rrethimi i varrezave”. <Link href="/dokumentet">Lexo statutin origjinal ↗</Link></aside></div>
      </div>
    </section>
    <section className="premium-commitments">
      <div className="premium-shell" data-reveal><div className="home-section-heading"><div><span className="premium-eyebrow">ANGAZHIMI YNË</span><h2>Kontribut që ndihet.</h2></div><p>Fushat e veprimtarisë burojnë nga misioni i dokumentuar i Shoqatës dhe nevojat konkrete të komunitetit.</p></div><div className="premium-commitment-grid">{commitments.map(([number, title, text]) => <article key={number}><span>{number}</span><h3>{title}</h3><p>{text}</p></article>)}</div></div>
    </section>
    <HistoricalRainca projects={projects} records={history} currentYear={currentYear}/>
    <section className="premium-quote-band"><div className="premium-shell" data-reveal><p>“Për Raincën. Bashkë.”</p><span>Një lidhje e vazhdueshme mes bashkëvendasve dhe vendlindjes.</span></div></section>
  </main>;
}
