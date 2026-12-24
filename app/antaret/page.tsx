import type { Metadata } from "next";
import Link from "next/link";
import MemberDirectoryV2 from "@/components/MemberDirectoryV2";
import PageHero from "@/components/PageHero";
import { membershipSnapshot, type PublicDirectoryMember } from "@/data/member-records";
import { isPreview } from "@/lib/runtime-config";
import { getV2Members } from "@/lib/v2-members";
import { membershipSummary, paymentAmount } from "@/lib/membership-years";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Anëtarët", description: "Lista publike e anëtarëve dhe pagesat e regjistruara të Shoqatës Rainca." };

export default async function MembersPage() {
  const { members, databaseMode, overrides, calendar } = await getV2Members();
  const active = members.filter((member) => !member.archived);
  const current = membershipSummary(active, calendar.current);
  const publicMembers: PublicDirectoryMember[] = active.filter(member => member.isPublic).map(member => ({
    sourceNo: member.sourceNo, firstName: member.firstName, lastName: member.lastName,
    payments: Object.fromEntries(calendar.publicYears.flatMap(year => {
      const amount = paymentAmount(member, year);
      return amount === null ? [] : [[year, amount]];
    }))
  }));
  return <main>
    <PageHero eyebrow="ANËTARËT E SHOQATËS" title="Një listë. Një komunitet." description="Publikohen vetëm emri, mbiemri dhe pagesat e regjistruara sipas viteve. Adresa, telefoni dhe emaili nuk shfaqen publikisht." action={{ href: "/#anetaresia", label: "Paguaj anëtarësinë" }}/>
    <section className="premium-shell" style={{padding:"22px 0",display:"flex",alignItems:"center",justifyContent:"space-between",gap:16,flexWrap:"wrap"}}><div><strong>Hapësira jote personale</strong><p style={{margin:0}}>Kontrollo pagesat, kontaktin dhe propozimet me kodin tënd privat.</p></div><div style={{display:"flex",gap:10,flexWrap:"wrap"}}><Link className="portal-quiet" href="/diaspora">Harta e diasporës →</Link><Link className="portal-quiet" href="/portali">Hyr në portal →</Link></div></section>
    <section className="premium-member-overview"><div className="premium-shell" data-reveal><article><small>{isPreview ? "Profile testuese në listë" : "Anëtarë në listën aktuale"}</small><strong>{databaseMode ? active.length : "—"}</strong><span>{isPreview ? "Databaza sintetike e Preview" : `Burimi fillestar · ${membershipSnapshot.updatedAt}`}</span></article><article><small>{isPreview ? "Me pagesë testuese" : "Me pagesë të regjistruar"} · {calendar.current}</small><strong>{databaseMode ? current.paid : "—"}</strong><span>{current.recorded ? Math.round(current.paid / Math.max(1, active.length) * 100) + "% e listës aktuale" : databaseMode ? "Ende pa regjistrime për këtë vit" : "Përkohësisht pa të dhëna"}</span></article><article><small>{isPreview ? "Shuma testuese" : "Shuma e shënuar"} · {calendar.current}</small><strong>{current.amountCHF === null ? "—" : new Intl.NumberFormat("de-CH").format(current.amountCHF) + " CHF"}</strong><span>Regjistrim në listë, jo konfirmim bankar</span></article></div></section>
    <section className="premium-members-directory"><div className="premium-shell" data-reveal><div className="premium-list-heading"><div><span className="premium-eyebrow">DIREKTORIA</span><h2>Kërko anëtarin.</h2></div><p>“—” = pa shumë të regjistruar; “0” = zero e regjistruar. {calendar.publicYears.includes(calendar.next) && `Viti ${calendar.next} është i hapur për parapagime.`}</p></div>{databaseMode ? <MemberDirectoryV2 members={publicMembers} years={calendar.publicYears} currentYear={calendar.current}/> : <p role="status">Lista publike nuk është në dispozicion për momentin. Provo përsëri më vonë.</p>}<div className="premium-source-note"><strong>Burimi</strong>{isPreview
      ? <p>Profile dhe pagesa të krijuara për testim.</p>
      : <p>Lista e anëtarëve e Shoqatës Rainca, {membershipSnapshot.updatedAt}. {databaseMode && overrides.length > 0 ? "Ndryshimet e verifikuara nga Admin V2 aplikohen mbi listën bazë pa e mbishkruar atë." : "Lista bazë ruhet si referencë."}</p>}</div></div></section>
  </main>;
}
