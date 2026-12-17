import type { Metadata } from "next";
import MemberDirectoryV2 from "@/components/MemberDirectoryV2";
import PageHero from "@/components/PageHero";
import { membershipSnapshot } from "@/data/member-records";
import { getV2Members } from "@/lib/v2-members";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Anëtarët", description: "Lista publike e anëtarëve dhe pagesat e regjistruara të Shoqatës Rainca." };

export default async function MembersPage() {
  const { members, databaseMode, overrides } = await getV2Members();
  const active = members.filter((member) => !member.archived);
  const paid2026 = active.filter((member) => member.payments["2026"] > 0).length;
  const amount2026 = active.reduce((sum, member) => sum + member.payments["2026"], 0);
  return <main>
    <PageHero eyebrow="ANËTARËT E SHOQATËS" title="Një listë. Një komunitet." description="Publikohen vetëm emri, mbiemri dhe pagesat e regjistruara sipas viteve. Adresa, telefoni dhe emaili nuk shfaqen publikisht." action={{ href: "/#anetaresia", label: "Paguaj anëtarësinë" }}/>
    <section className="premium-member-overview"><div className="premium-shell" data-reveal><article><small>Anëtarë aktivë</small><strong>{active.length}</strong><span>Lista e përditësuar më {membershipSnapshot.updatedAt}</span></article><article><small>Me pagesë · 2026</small><strong>{paid2026}</strong><span>{Math.round(paid2026 / Math.max(1, active.length) * 100)}% e listës aktuale</span></article><article><small>Shuma e shënuar · 2026</small><strong>{new Intl.NumberFormat("de-CH").format(amount2026)} CHF</strong><span>Regjistrim në listë, jo konfirmim bankar</span></article></div></section>
    <section className="premium-members-directory"><div className="premium-shell" data-reveal><div className="premium-list-heading"><div><span className="premium-eyebrow">DIREKTORIA</span><h2>Kërko anëtarin.</h2></div><p>“—” nënkupton qelizë bosh në burim; “0” është vlerë e shënuar si zero.</p></div><MemberDirectoryV2 members={active}/><div className="premium-source-note"><strong>Burimi</strong><p>Lista e anëtarëve e Shoqatës Rainca, {membershipSnapshot.updatedAt}. {databaseMode && overrides.length > 0 ? "Ndryshimet e verifikuara nga Admin V2 aplikohen mbi listën bazë pa e mbishkruar atë." : "Lista bazë ruhet si referencë."}</p></div></div></section>
  </main>;
}
