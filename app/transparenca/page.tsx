import type { Metadata } from "next";
import Link from "next/link";
import FinancialDashboard from "@/components/FinancialDashboard";
import PageHero from "@/components/PageHero";
import { financialSources } from "@/data/finance-sources";
import { getV2Members } from "@/lib/v2-members";
import { getV2Documents, getV2FinancialEntries, getV2FinancialReports } from "@/lib/v2-transparency";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Transparenca", description: "Dashboard financiar, raportet dhe burimet e dokumentuara të Shoqatës Rainca." };

export default async function TransparencyPage() {
  const [reports, entries, documents, memberData] = await Promise.all([getV2FinancialReports(), getV2FinancialEntries(), getV2Documents(), getV2Members()]);
  const members = memberData.members.filter((member) => !member.archived);
  const membership = (["2023","2024","2025","2026"] as const).map((year) => ({year: Number(year), membersWithPayment: members.filter((member) => member.payments[year] > 0).length, recordedCHF: members.reduce((sum, member) => sum + member.payments[year], 0)}));
  const dashboardReports = reports.map((report) => ({id: report.id, year: report.year, title: report.title, income: report.income === null ? null : Number(report.income), expenses: report.expenses === null ? null : Number(report.expenses), note: report.note, pdfUrl: report.pdfUrl}));
  const dashboardEntries = entries.map((entry) => ({id: entry.id, year: entry.year, entryDate: entry.entryDate, title: entry.title, category: entry.category, direction: entry.direction, amount: Number(entry.amount), currency: entry.currency, documentUrl: entry.documentUrl}));
  return <main><PageHero eyebrow="TRANSPARENCA FINANCIARE" title="Shifra me burim. Jo supozime." description="Monedhat nuk përzihen pa kurs të dokumentuar, mungesa e të dhënave nuk paraqitet si zero dhe zërat e njëjtë nuk numërohen dy herë." action={{href:"/dokumentet",label:"Dokumentet publike"}}/>
    <section className="premium-finance-wrap"><div className="premium-shell" data-reveal><FinancialDashboard reports={dashboardReports} entries={dashboardEntries} membership={membership} sources={financialSources}/></div></section>
    <section className="premium-transparency-links"><div className="premium-shell" data-reveal><article><span className="premium-eyebrow">DOKUMENTET</span><strong>{documents.length}</strong><h2>Dokumente publike.</h2><p>Statuti, formularët dhe raportet që kanë një burim të publikuar.</p><Link href="/dokumentet">Hap dokumentet ↗</Link></article><article><span className="premium-eyebrow">METODOLOGJIA</span><h2>Çfarë nuk dimë, e themi qartë.</h2><p>Vitet pa raporte të plota, mospërputhjet dhe konvertimet e përafërta shpjegohen pranë çdo grafiku.</p><Link href="/rreth-shoqates#historiku">Shiko arkivin ↗</Link></article></div></section>
  </main>;
}
