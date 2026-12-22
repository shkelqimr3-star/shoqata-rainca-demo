import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import ProjectProposalForm from "@/components/ProjectProposalForm";

export const metadata: Metadata = { title: "Propozo projekt", description: "Dërgo një propozim për një projekt në Raincë për shqyrtim nga Shoqata." };

export default function ProposeProjectPage() {
  return <main><PageHero eyebrow="PJESËMARRJE NGA KOMUNITETI" title="Ideja jote mund të bëhet projekt." description="Përshkruaj një nevojë ose ide për Raincën. Propozimi ruhet privatisht, shqyrtohet nga Shoqata dhe nuk publikohet pa vendim." action={{ href: "/raporto-problem", label: "Raporto një problem" }}/>
    <section className="proposal-page"><div className="premium-shell proposal-layout" data-reveal><aside><span className="premium-eyebrow">SI FUNKSIONON</span><ol><li><b>01</b><div><strong>Dërgo idenë</strong><p>Shpjego problemin, zgjidhjen dhe përfituesit.</p></div></li><li><b>02</b><div><strong>Shqyrtohet privatisht</strong><p>Administratori e klasifikon dhe mund të kërkojë sqarime.</p></div></li><li><b>03</b><div><strong>Publikohet vetëm pas miratimit</strong><p>Nuk paraqitet si projekt real pa vendim dhe të dhëna të verifikuara.</p></div></li></ol></aside><ProjectProposalForm/></div></section>
  </main>;
}
