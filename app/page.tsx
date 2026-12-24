import Image from "next/image";
import Link from "next/link";
import EventCountdown from "@/components/EventCountdown";
import HomeImpactDashboard from "@/components/HomeImpactDashboard";
import PaymentMethods from "@/components/PaymentMethods";
import ProjectArchive from "@/components/ProjectArchive";
import { financialSources } from "@/data/finance-sources";
import { publicPaymentBank } from "@/data/payment-source";
import { publicArchiveProjects } from "@/lib/public-project-archive";
import { formatEventDate, formatEventTime, getV2Events, getV2Projects } from "@/lib/v2-content";
import { getV2Members } from "@/lib/v2-members";
import { membershipSummary } from "@/lib/membership-years";
import { isPreview } from "@/lib/runtime-config";
import { getV2TransparencySettings } from "@/lib/v2-transparency";

export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const [events, projects, memberData, settings] = await Promise.all([
    getV2Events(), getV2Projects(), getV2Members(), getV2TransparencySettings()
  ]);
  const now = new Date();
  const nextEvent = events.find((event) => event.startsAt >= now);
  const members = memberData.members.filter((member) => !member.archived);
  const calendar = memberData.calendar;
  const membership = calendar.publicYears.map(year => membershipSummary(members, year));
  const latest = membershipSummary(members, calendar.current);
  const number = new Intl.NumberFormat("de-CH");
  const financeNumber = (source: unknown, key: string) => {
    const value = (source as Record<string, unknown>)[key];
    return typeof value === "number" ? value : null;
  };
  const finance = financialSources.map((source) => ({
    year: source.year,
    fundCHF: financeNumber(source, "endingBalanceCHF") ?? (source.year === 2025 ? source.highlights.find((item) => item.currency === "CHF" && /gjendja.*fondit/i.test(item.label))?.amount ?? null : null),
    incomeCHF: financeNumber(source, "annualIncomeCHF"),
    expensesCHF: financeNumber(source, "annualExpensesCHF"),
    label: source.sourceTitle
  })).sort((a, b) => b.year - a.year);
  const archive = publicArchiveProjects(projects);

  return (
    <main>
      <section className="premium-home-hero">
        <div className="premium-home-media" aria-hidden="true"><Image src="/rainca-original.jpeg" alt="" fill priority sizes="100vw" /></div>
        <div className="premium-home-shade" />
        <div className="premium-shell premium-home-content">
          <div className="premium-home-copy" data-reveal>
            <span className="premium-eyebrow light">SHOQATA RAINCA · 2010—{calendar.currentYear}</span>
            <h1>Për Raincën.<br/><em>Bashkë.</em></h1>
            <p>Një komunitet që e kthen solidaritetin e diasporës në projekte, kujdes dhe mundësi për vendlindjen.</p>
            <div className="premium-home-actions"><Link href="/projektet">Eksploro projektet <span>↗</span></Link><Link href="/behu-anetar">Bëhu anëtar</Link></div>
          </div>
          <div className="premium-hero-stats" data-reveal>
            <article><strong>{memberData.databaseMode ? number.format(members.length) : "—"}</strong><span>{isPreview ? "Profile testuese në listë" : "Anëtarë në listën aktuale"}</span></article>
            <article><strong>{memberData.databaseMode ? number.format(latest.paid) : "—"}</strong><span>{isPreview ? "Me pagesë testuese" : "Me pagesë të regjistruar"} · {calendar.currentYear}</span></article>
            <article><strong>100 CHF</strong><span>Anëtarësia standarde vjetore</span></article>
          </div>
        </div>
        <a className="hero-scroll-cue" href="#ndikimi"><span/>Zbulo më shumë</a>
      </section>

      {nextEvent && <section className="premium-next-event" data-reveal>
        <div className="premium-shell">
          <div className="next-event-date"><strong>{new Intl.DateTimeFormat("sq-AL", { timeZone: "Europe/Zurich", day: "2-digit" }).format(nextEvent.startsAt)}</strong><span>{new Intl.DateTimeFormat("sq-AL", { timeZone: "Europe/Zurich", month: "short", year: "numeric" }).format(nextEvent.startsAt)}</span></div>
          <div className="next-event-copy"><span className="premium-eyebrow">EVENTI I ARDHSHËM</span><h2>{nextEvent.title}</h2><p>{nextEvent.location} · {formatEventDate(nextEvent.startsAt)} · Ora {formatEventTime(nextEvent.startsAt)}</p></div>
          <EventCountdown target={nextEvent.startsAt.toISOString()} />
          <Link href="/eventet" aria-label="Shiko detajet e eventit">↗</Link>
        </div>
      </section>}

      <div id="ndikimi"><HomeImpactDashboard membership={membership} finance={finance} totalMembers={members.length} currentYear={calendar.currentYear} /></div>

      <section className="home-map-intro">
        <div className="premium-shell home-section-heading" data-reveal>
          <div><span className="premium-eyebrow">GJURMË NË VENDLINDJE</span><h2>Projektet në hartën e Raincës.</h2></div>
          <p>Vendndodhjet përdorin koordinatat e dokumentuara. Projektet që përfshijnë të gjithë fshatin paraqiten veçmas, pa koordinata të sajuara.</p>
        </div>
      </section>
      <ProjectArchive projects={archive} home />

      <section className="premium-home-story"><div className="premium-shell" data-reveal><span className="premium-eyebrow">KOMUNITETI NËPËR BOTË</span><div><h2>Rainca nuk ka kufij.</h2><div><p>Harta e diasporës lidh anëtarët e Shoqatës përmes statistikave të verifikuara sipas shteteve dhe qyteteve, duke ruajtur privatësinë e secilit.</p><Link href="/diaspora">Eksploro hartën e diasporës <span>↗</span></Link></div></div></div></section>

      <section id="anetaresia" className="premium-payment-section">
        <div className="premium-shell premium-payment-grid" data-reveal>
          <div className="premium-payment-copy">
            <span className="premium-eyebrow light">ANËTARËSIA & DONACIONET</span>
            <h2>Një kontribut.<br/>Shumë ndikim.</h2>
            <p>Anëtarësia standarde mbetet 100 CHF në vit. Përdor vetëm Swiss QR-në, IBAN-in dhe mënyrat origjinale të pagesës së Shoqatës.</p>
            <div className="payment-trust"><span>✓ Të dhëna origjinale</span><span>✓ Pagesë e identifikueshme</span><span>✓ Asnjë tarifë nga faqja</span></div>
          </div>
          <PaymentMethods bank={publicPaymentBank(settings)} home donationNote={settings.donationNote} germanyPaymentNote={settings.germanyPaymentNote}/>
        </div>
      </section>

      <section className="premium-home-story">
        <div className="premium-shell" data-reveal>
          <span className="premium-eyebrow">QË NGA VITI 2010</span>
          <div><h2>Një histori e shkruar me kontribute.</h2><div><p>Shoqata u themelua më 23 maj 2010 në Regensdorf të Zürichut. Arkivi digjital lidh projektet, vendimet, fotografitë dhe burimet e dokumentuara pa mbushur boshllëqet me të dhëna të sajuara.</p><Link href="/rreth-shoqates#historiku">Eksploro historikun 2010–{calendar.currentYear} <span>↗</span></Link></div></div>
        </div>
      </section>

      <section className="premium-cta-band">
        <div className="premium-shell" data-reveal><div><span className="premium-eyebrow light">IDE PËR RAINCËN?</span><h2>Propozo projektin e ardhshëm.</h2></div><Link href="/propozo-projekt">Dërgo propozimin <span>↗</span></Link></div>
      </section>
    </main>
  );
}
