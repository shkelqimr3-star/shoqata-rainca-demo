import Link from "next/link";
import PaymentMethods from "@/components/PaymentMethods";
import { publicPaymentBank } from "@/data/payment-source";
import {
  formatMoney,
  formatPublicDate,
  getV2Donations,
  getV2TransparencySettings
} from "@/lib/v2-transparency";

export const dynamic = "force-dynamic";

export default async function DonationsPage() {
  const [settings, donations] = await Promise.all([
    getV2TransparencySettings(),
    getV2Donations()
  ]);

  return (
    <>
      <header className="site-header"><div className="shell nav-wrap"><Link className="brand" href="/"><img className="brand-symbol" src="/rainca-trees.svg" alt="" width={56} height={40} /><span><strong>Shoqata Rainca</strong><small>Që nga viti 2010</small></span></Link><nav><Link href="/">Ballina</Link><Link href="/transparenca">Transparenca</Link><Link href="/dokumentet">Dokumentet</Link><Link href="/donacionet">Donacionet</Link></nav></div></header>
      <main>
        <section className="listing-hero"><div className="shell"><span className="eyebrow light">DONACIONET</span><h1>Mbështet Raincën.</h1><p>Donacionet janë të ndara nga pagesa vjetore e anëtarësisë.</p></div></section>

        <section className="section"><div className="shell"><PaymentMethods bank={publicPaymentBank(settings)} donationNote={settings.donationNote} germanyPaymentNote={settings.germanyPaymentNote}/></div></section>

        <section className="section soft">
          <div className="shell">
            <div className="section-head"><div><span className="eyebrow">EVIDENCA PUBLIKE</span><h2>Donacionet e publikuara</h2></div></div>
            {donations.length === 0 ? <div className="public-empty">Ende nuk ka donacione të publikuara në këtë faqe.</div> :
            <div className="donation-public-list">{donations.map((donation) => <article key={donation.id}><div><strong>{donation.purpose}</strong><span>{formatPublicDate(donation.donationDate)}{donation.note ? ` · ${donation.note}` : ""}</span></div><b>{formatMoney(donation.amount, donation.currency)}</b></article>)}</div>}
          </div>
        </section>
      </main>
    </>
  );
}
