import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import VillageReportForms from "@/components/VillageReportForms";
import "./reports.css";

export const metadata: Metadata = {
  title: "Raporto një problem në Raincë",
  description: "Raporto një problem me ndriçimin, rrugët, mbeturinat ose mirëmbajtjen dhe ndiqe me kod privat.",
  alternates: { canonical: "/raporto-problem" }
};

export default function ReportPage() {
  return <main>
    <PageHero eyebrow="RAINCA · RAPORTIMET E BANORËVE" title="Raporto një problem në fshat."
      description="Trego ku është problemi dhe çfarë duhet shqyrtuar. Raportimin dhe fotografinë mund t’i shohë vetëm administratori i Shoqatës."
      action={{ href: "#statusi", label: "Kontrollo statusin" }} />
    <section className="proposal-page"><div className="premium-shell">
      <VillageReportForms />
      <p className="report-footnote">Shqyrtimi nga Shoqata nuk garanton që problemi do të zgjidhet. Për rrezik të menjëhershëm, kontakto shërbimet përgjegjëse.</p>
    </div></section>
  </main>;
}
