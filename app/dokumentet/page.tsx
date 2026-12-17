import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import { getV2Documents } from "@/lib/v2-transparency";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Dokumentet", description: "Statuti dhe dokumentet publike të Shoqatës Rainca." };

export default async function DocumentsPage() {
  const documents = await getV2Documents();
  return <main><PageHero eyebrow="BURIMET ORIGJINALE" title="Dokumentet publike." description="Dokumente të Shoqatës të paraqitura pa ndryshuar përmbajtjen e tyre."/>
    <section className="premium-documents"><div className="premium-shell" data-reveal><article className="featured-document"><div><span>STATUT · PDF</span><h2>Statuti i Shoqatës Rainca</h2><p>Versioni origjinal i publikuar në arkivin e faqes.</p></div><a href="/statuti-shoqates-rainca-versioni-II.pdf" target="_blank" rel="noopener noreferrer">Lexo PDF ↗</a></article>{documents.length > 0 && <div className="premium-document-list">{documents.map((document) => <a key={document.id} href={document.fileUrl} target="_blank" rel="noopener noreferrer"><span>{document.category}{document.year ? ` · ${document.year}` : ""}</span><strong>{document.title}</strong><p>{document.description || "Dokument publik"}</p><b>↗</b></a>)}</div>}</div></section>
  </main>;
}
