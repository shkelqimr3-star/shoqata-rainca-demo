import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import PaymentMethods from "@/components/PaymentMethods";
import { publicPaymentBank } from "@/data/payment-source";
import { formatMoney, formatPublicDate, getV2Donations, getV2TransparencySettings } from "@/lib/v2-transparency";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Donacionet", description: "Mënyrat origjinale të donacionit dhe evidenca publike e Shoqatës Rainca." };

export default async function DonationsPage() {
  const [settings, donations] = await Promise.all([getV2TransparencySettings(), getV2Donations()]);
  return <main><PageHero eyebrow="KONTRIBUO PËR RAINCËN" title="Donacione me qëllim të qartë." description="Donacionet janë vullnetare dhe mbahen të ndara nga anëtarësia standarde prej 100 CHF."/>
    <section className="premium-donations"><div className="premium-shell premium-donation-grid" data-reveal><div><span className="premium-eyebrow">MËNYRAT E PAGESËS</span><h2>IBAN, Swiss QR dhe TWINT.</h2><p>Përdor vetëm të dhënat origjinale. Kontrollo gjithmonë përfituesin para konfirmimit të pagesës.</p></div><PaymentMethods bank={publicPaymentBank(settings)} donationNote={settings.donationNote} germanyPaymentNote={settings.germanyPaymentNote}/></div></section>
    {donations.length > 0 && <section className="premium-donation-ledger"><div className="premium-shell" data-reveal><div className="premium-list-heading"><div><span className="premium-eyebrow">EVIDENCA PUBLIKE</span><h2>Donacionet e publikuara.</h2></div></div><div>{donations.map((donation) => <article key={donation.id}><span>{formatPublicDate(donation.donationDate)} · {donation.status === "PLEDGED" ? "Premtuar" : donation.status === "TRANSFERRED" ? "Transferuar" : "Mbledhur"}</span><strong>{donation.purpose}</strong><b>{formatMoney(donation.amount,donation.currency)}</b></article>)}</div></div></section>}
  </main>;
}
