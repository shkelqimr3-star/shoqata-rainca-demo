import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import ProjectArchive from "@/components/ProjectArchive";
import { getCommunityInitiatives } from "@/lib/community";
import { publicArchiveProjects } from "@/lib/public-project-archive";
import { getV2Projects } from "@/lib/v2-content";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Projektet", description: "Projektet dhe aktivitetet e dokumentuara të Shoqatës Rainca në hartën e Raincës." };

export default async function ProjectsPage() {
  const [projects, initiatives] = await Promise.all([getV2Projects(), getCommunityInitiatives()]);
  return <main>
    <PageHero eyebrow="PUNA E SHOQATËS" title="Projekte me gjurmë konkrete." description="Eksploro projektet sipas vendndodhjes, vitit, kategorisë dhe statusit. Koordinatat paraqiten vetëm kur janë dokumentuar." action={{ href: "/propozo-projekt", label: "Propozo një projekt" }}/>
    {initiatives.length > 0 && <section className="future-projects-section"><div className="premium-shell" data-reveal><div className="premium-list-heading"><div><span className="premium-eyebrow">PROJEKTET E ARDHSHME</span><h2>Objektiva në progres.</h2></div></div><div className="future-project-grid">{initiatives.map((item) => { const goal = Number(item.goalAmount); const raised = Number(item.raisedAmount); const progress = goal > 0 ? Math.min(100, raised / goal * 100) : 0; return <article key={item.id}><span>{item.status}</span><h3>{item.title}</h3><p>{item.summary}</p><div className="future-progress"><i style={{width: `${progress}%`}}/></div><div><strong>{new Intl.NumberFormat("de-CH").format(raised)} {item.currency}</strong><small>nga {new Intl.NumberFormat("de-CH").format(goal)} {item.currency}</small></div></article>; })}</div></div></section>}
    <ProjectArchive projects={publicArchiveProjects(projects)} />
    <section className="premium-project-proposal"><div className="premium-shell" data-reveal><div><span className="premium-eyebrow light">PJESËMARRJE NGA BANORËT</span><h2>Ke një ide për Raincën?</h2><p>Propozimi ruhet privatisht dhe shqyrtohet nga Shoqata. Asgjë nuk publikohet automatikisht.</p></div><Link href="/propozo-projekt">Dërgo propozimin ↗</Link></div></section>
  </main>;
}
