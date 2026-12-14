import Link from "next/link";
import PaymentMethods from "@/components/PaymentMethods";
import { HistoricalImpact } from "@/components/HistoricalRainca";
import { publicPaymentBank } from "@/data/payment-source";
import MembershipInsights, { type MembershipYearSummary } from "@/components/MembershipInsights";
import ProjectArchive from "@/components/ProjectArchive";
import { publicArchiveProjects } from "@/lib/public-project-archive";
import FinancialDashboard from "@/components/FinancialDashboard";
import { financialSources } from "@/data/finance-sources";
import { getV2FinancialReports, getV2FinancialEntries, getV2TransparencySettings } from "@/lib/v2-transparency";
import { getV2Members } from "@/lib/v2-members";
import type { PaymentYear } from "@/data/member-records";
import {
  formatEventDate,
  formatEventTime,
  getV2Events,
  getV2Projects
} from "@/lib/v2-content";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [events, projects, memberData, reports, entries, settings] = await Promise.all([getV2Events(), getV2Projects(), getV2Members(), getV2FinancialReports(), getV2FinancialEntries(), getV2TransparencySettings()]);
  const now = new Date();
  const upcomingEvent = events.find((event) => event.startsAt >= now);
  const nextEvent = upcomingEvent;
  const activeMembers = memberData.members.filter((member) => !member.archived);
  const membershipYears: PaymentYear[] = ["2023", "2024", "2025", "2026"];
  const membershipStats: MembershipYearSummary[] = membershipYears.map((year) => ({
    year,
    paid: activeMembers.filter((member) => member.payments[year] > 0).length,
    amountCHF: activeMembers.reduce((total, member) => total + member.payments[year], 0)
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

  const financeMembershipYears = membershipStats.map(item => ({ year: Number(item.year), membersWithPayment: item.paid, recordedCHF: item.amountCHF }));
  const projectSummaries = publicArchiveProjects(projects);

  return (
    <>
      <header className="site-header">
        <div className="shell nav-wrap">
          <Link className="brand" href="/" aria-label="Shoqata Rainca">
            <img className="brand-symbol" src="/rainca-trees.svg" alt="" width={56} height={40} />
            <span><strong>Shoqata Rainca</strong><small>Që nga viti 2010</small></span>
          </Link>
          <nav aria-label="Navigimi kryesor">
            <Link href="/rreth-shoqates">Rreth Shoqatës</Link>
            <Link href="/eventet">Eventet</Link>
            <Link href="/projektet">Projektet</Link>
            <Link href="/antaret">Anëtarët</Link>
            <a href="#statistikat">Statistikat</a>
            <Link href="/galeria">Galeria</Link>
            <a href="#anetaresia">Anëtarësia</a>
            <Link href="/transparenca">Transparenca</Link>
          </nav>
        </div>
      </header>

      <main id="top">
        <section className="hero hero-with-original-photo">
          <div className="hero-original-photo">
            <img src="/rainca-original.jpeg" width={1536} height={2048} alt="Pamje origjinale e fshatit Raincë me peizazhin dhe vulën Rainca Info" fetchPriority="high" />
          </div>
          <div className="shell hero-inner">
            <div className="hero-copy">
              <span className="eyebrow light">SHOQATA RAINCA</span>
              <h1>Për Raincën.<br />Bashkë.</h1>
              <p>Informacione, aktivitete, projekte dhe transparencë për anëtarët dhe bashkëfshatarët.</p>
              <div className="hero-actions">
                <Link className="button primary" href="/eventet">Eventet</Link>
                <Link className="button ghost" href="/antaret">Lista e anëtarëve</Link>
              </div>
            </div>
          </div>
        </section>


        {nextEvent && <section id="eventi" className="section event-section">
          <div className="shell">
            <div className="section-head">
              <div><span className="eyebrow">EVENTI I ARDHSHËM</span><h2>{nextEvent.title}</h2></div>
              <Link className="quietLink desktopOnly" href="/eventet">Të gjitha eventet →</Link>
            </div>
            <div className="event-card">
              <div className="event-main">
                <span className="pill">Event</span>
                <h3>{nextEvent.location}</h3>
                <p className="event-meta">{formatEventDate(nextEvent.startsAt)} · Ora {formatEventTime(nextEvent.startsAt)}</p>
                <p>{nextEvent.description}</p>
                {nextEvent.details && <div className="public-details">{nextEvent.details}</div>}
              </div>
              <div className="event-side-callout">
                <span>Informacionet e eventit</span>
                <strong>{formatEventDate(nextEvent.startsAt)}</strong>
                <Link href="/eventet">Shiko detajet →</Link>
              </div>
            </div>
          </div>
        </section>}

        <MembershipInsights years={membershipStats} totalMembers={activeMembers.length} updatedAt="07.12.2026" />

        <div id="financat" className="shell finance-dashboard-shell">
          <FinancialDashboard reports={dashboardReports} entries={dashboardEntries} membership={financeMembershipYears} sources={financialSources} embedded />
        </div>

        <section id="anetaresia" className="section membership rainca-payments-home">
          <div className="shell">
            <div className="payment-section-heading">
              <span className="eyebrow light">ANËTARËSIA & DONACIONET</span>
              <h2>Kontribuo për Raincën.</h2>
              <p>Pagesa vjetore e anëtarësisë dhe donacionet vullnetare. Të dhënat e pagesave ruhen sipas vitit nga administratori i Shoqatës.</p>
              <Link className="text-link-light" href="/antaret">Shiko listën e anëtarëve →</Link>
            </div>
            <PaymentMethods bank={publicPaymentBank(settings)} home donationNote={settings.donationNote} germanyPaymentNote={settings.germanyPaymentNote}/>
          </div>
        </section>

        <ProjectArchive projects={projectSummaries} home />
        <div className="shell history-impact-shell"><HistoricalImpact /></div>

        <section id="transparenca" className="section">
          <div className="shell transparency">
            <div><span className="eyebrow">TRANSPARENCA</span><h2>Raportet, projektet dhe dokumentet në një vend.</h2></div>
            <div className="link-grid">
              <Link href="/transparenca"><strong>Raportet financiare</strong><span>Sipas viteve, vetëm me të dhëna të verifikuara.</span></Link>
              <Link href="/projektet"><strong>Projektet</strong><span>Aktivitetet dhe mbështetjet e Shoqatës.</span></Link>
              <Link href="/dokumentet"><strong>Dokumentet</strong><span>Formularë, statut dhe dokumente publike.</span></Link>
              <Link href="/donacionet"><strong>Donacionet</strong><span>Të ndara nga pagesat e anëtarësisë.</span></Link>
            </div>
          </div>
        </section>
        <section className="section about-home-section" aria-labelledby="rreth-shoqates-heading">
          <div className="shell about-home-grid">
            <div>
              <span className="eyebrow">RRETH SHOQATËS</span>
              <h2 id="rreth-shoqates-heading">Bashkë për vendlindjen tonë.</h2>
            </div>
            <div className="about-home-copy">
              <p>Që nga viti 2010, Shoqata Rainca bashkon kontributet e bashkëvendasve për të mbështetur familjet, komunitetin dhe zhvillimin e fshatit.</p>
              <Link className="about-text-link" href="/rreth-shoqates">Njihu me historinë dhe misionin e Shoqatës <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </section>
      </main>

      <footer id="kontakt">
        <div className="shell footer-grid">
          <div><strong>Shoqata Rainca</strong><span>shoqata-rainca.ch</span></div>
          <div><span>info@shoqata-rainca.ch</span><span>Facebook: Shoqata Rainca</span></div>
          <div className="footer-note">Bashkë për Raincën</div>
        </div>
      </footer>
    </>
  );
}
