import Link from "next/link";
import { publicPaymentBank } from "@/data/payment-source";
import FinancialDashboard from "@/components/FinancialDashboard";
import { financialSources } from "@/data/finance-sources";
import { getV2Members } from "@/lib/v2-members";
import {
  formatMoney,
  getV2FinancialEntries,
  getV2Documents,
  getV2Donations,
  getV2FinancialReports,
  getV2TransparencySettings
} from "@/lib/v2-transparency";

export const dynamic = "force-dynamic";

export default async function TransparencyPage() {
  const [settings, reports, entries, documents, donations, memberData] = await Promise.all([
    getV2TransparencySettings(),
    getV2FinancialReports(),
    getV2FinancialEntries(),
    getV2Documents(),
    getV2Donations(),
    getV2Members()
  ]);
  const members = memberData.members.filter((member) => !member.archived);
  const membershipYears = (["2023", "2024", "2025", "2026"] as const).map((year) => ({
    year: Number(year),
    membersWithPayment: members.filter((member) => member.payments[year] > 0).length,
    recordedCHF: members.reduce((sum, member) => sum + member.payments[year], 0)
  }));
  const dashboardReports = reports.map((report) => ({
    id: report.id, year: report.year, title: report.title,
    income: report.income === null ? null : Number(report.income),
    expenses: report.expenses === null ? null : Number(report.expenses),
    note: report.note, pdfUrl: report.pdfUrl
  }));
  const dashboardEntries = entries.map((entry) => ({
    id: entry.id, year: entry.year, entryDate: entry.entryDate,
    title: entry.title, category: entry.category, direction: entry.direction,
    amount: Number(entry.amount), currency: entry.currency, documentUrl: entry.documentUrl
  }));

  const totalDonations = donations
    .filter((item) => item.currency === "CHF")
    .reduce((sum, item) => sum + Number(item.amount || 0), 0);

  return (
    <>
      <header className="site-header">
        <div className="shell nav-wrap">
          <Link className="brand" href="/"><img className="brand-symbol" src="/rainca-trees.svg" alt="" width={56} height={40} /><span><strong>Shoqata Rainca</strong><small>Që nga viti 2010</small></span></Link>
          <nav><Link href="/">Ballina</Link><Link href="/projektet">Projektet</Link><Link href="/transparenca">Transparenca</Link><Link href="/dokumentet">Dokumentet</Link><Link href="/donacionet">Donacionet</Link></nav>
        </div>
      </header>
      <main>
        <section className="listing-hero">
          <div className="shell"><span className="eyebrow light">TRANSPARENCA</span><h1>Raporte të qarta.</h1><p>Publikohen vetëm të dhënat dhe dokumentet që Shoqata i ka verifikuar.</p></div>
        </section>

        <div className="shell finance-dashboard-shell">
          <FinancialDashboard reports={dashboardReports} entries={dashboardEntries} membership={membershipYears} sources={financialSources} />
        </div>

        <section className="section soft">
          <div className="shell transparency-public-grid">
            <div>
              <span className="eyebrow">DOKUMENTET</span>
              <h2>{documents.length} dokumente publike</h2>
              <p>Statuti, formularët dhe raportet publikohen në një listë të veçantë.</p>
              <Link className="button dark-public-button" href="/dokumentet">Shiko dokumentet</Link>
            </div>
            <div>
              <span className="eyebrow">DONACIONET</span>
              <h2>{donations.length} evidenca publike</h2>
              <p>{donations.length ? `Totali i donacioneve publike në CHF: ${formatMoney(String(totalDonations))}.` : "Donacionet shfaqen vetëm kur administratori vendos t’i publikojë."}</p>
              <Link className="button dark-public-button" href="/donacionet">Shiko donacionet</Link>
            </div>
          </div>
        </section>

        <section className="section donation-bank-strip">
          <div className="shell bank-strip-grid">
            <div><span className="eyebrow light">ANËTARËSIA</span><h2>{settings.membershipFee} {settings.currency} / vit</h2></div>
            <div><span>IBAN</span><strong>{publicPaymentBank(settings).iban}</strong><Link href="/#anetaresia" className="text-link-light">Mënyrat e pagesës →</Link></div>
          </div>
        </section>
      </main>
    </>
  );
}
