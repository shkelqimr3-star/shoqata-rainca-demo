import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { currentPortalMember } from "@/lib/member-portal";
import { paymentAmount } from "@/lib/membership-years";
import PortalPrint from "@/components/PortalPrint";

export const dynamic="force-dynamic";
export const metadata: Metadata={title:"Pasqyra personale",robots:{index:false,follow:false}};

export default async function PaymentStatement(){
  const identity=await currentPortalMember();
  if(!identity)redirect("/portali");
  const {member,calendar}=identity;
  return <main className="portal-dashboard portal-statement"><div className="portal-shell"><div className="portal-statement-actions"><Link href="/portali" className="portal-quiet">← Portali</Link><PortalPrint/></div><article className="portal-panel portal-statement-paper"><img src="/rainca-trees.svg" alt="Logo e Shoqatës Rainca" width={80} height={55}/><h1>Pasqyra personale e pagesave</h1><p>Shoqata Rainca · {new Date().toLocaleDateString("de-CH",{timeZone:"Europe/Zurich"})}</p><h2>{member.firstName} {member.lastName}</h2><p>Anëtari nr. {member.sourceNo}</p><table className="portal-table"><thead><tr><th>Viti</th><th>Shuma e regjistruar</th></tr></thead><tbody>{calendar.publicYears.map(year=>{const amount=paymentAmount(member,year);return <tr key={year}><td>{year}</td><td>{amount===null?"—":new Intl.NumberFormat("de-CH",{style:"currency",currency:"CHF"}).format(amount)}</td></tr>})}</tbody></table><p>“—” = pa shumë të regjistruar; 0 = zero e regjistruar.</p><p><strong>Shënim:</strong> dokument informativ i gjeneruar nga lista e anëtarësisë, jo konfirmim bankar apo dëshmi zyrtare e nënshkruar. Për vërtetim zyrtar kontakto kryesinë.</p><p>info@shoqata-rainca.ch</p></article></div></main>;
}
