import type { Metadata } from "next";
import PageHero from "@/components/PageHero";

export const metadata: Metadata = { title: "Bëhu anëtar" };

export default async function MembershipApplication({ searchParams }: { searchParams: Promise<{ saved?: string; gabim?: string }> }) {
  const { saved, gabim } = await searchParams;
  return <main>
    <PageHero eyebrow="ANËTARËSIA" title="Bëhu anëtar." description="Dërgo kërkesën tënde te Shoqata Rainca. Anëtarësia standarde vjetore është 100 CHF." action={{ href: "/#anetaresia", label: "Mënyrat e pagesës" }} />
    <section className="proposal-page"><div className="premium-shell">
      <form className="proposal-form membership-application" action="/api/apply" method="post">
        {saved === "1" && <div className="proposal-status" role="status"><p className="success">Kërkesa u dërgua.</p></div>}
        {gabim === "1" && <div className="proposal-status" role="alert"><p className="error">Kërkesa nuk u dërgua. Kontrollo të dhënat dhe provo përsëri.</p></div>}
        {gabim === "rate" && <div className="proposal-status" role="alert"><p className="error">Shumë kërkesa. Provo pas 15 minutash.</p></div>}
        <label className="proposal-honeypot" aria-hidden="true"><span>Faqja personale</span><input name="website" tabIndex={-1} autoComplete="off" /></label>
        <div className="proposal-form-grid">
          <label><span>Emri dhe mbiemri *</span><input name="fullName" autoComplete="name" maxLength={120} required /></label>
          <label><span>Email *</span><input name="email" type="email" autoComplete="email" maxLength={160} required /></label>
          <label><span>Telefoni</span><input name="phone" type="tel" autoComplete="tel" maxLength={60} /></label>
          <label><span>Qyteti</span><input name="city" autoComplete="address-level2" maxLength={120} /></label>
          <label><span>Shteti</span><input name="country" autoComplete="country-name" maxLength={120} /></label>
        </div>
        <label><span>Mesazhi</span><textarea name="message" rows={4} maxLength={2000} /></label>
        <button type="submit">Dërgo kërkesën <span aria-hidden="true">↗</span></button>
      </form>
    </div></section>
  </main>;
}
