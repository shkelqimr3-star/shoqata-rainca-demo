"use client";
import {useState} from "react";
import Link from "next/link";
import {paymentSource,type PaymentBank} from "@/data/payment-source";

function CopyField({label,value,copyValue}:{label:string;value:string;copyValue?:string}) {
  const [message,setMessage]=useState("");
  async function copy(){
    try { await navigator.clipboard.writeText(copyValue??value);setMessage("Kopjuar"); }
    catch { setMessage("Kopjoje manualisht"); }
  }
  return <div className="payment-copy-row"><div><dt>{label}</dt><dd>{value}</dd></div><button type="button" onClick={copy} aria-label={"Kopjo "+label}>{message==="Kopjuar"?"✓ Kopjuar":"Kopjo"}</button><span className="payment-sr" role="status">{message}</span></div>;
}

export default function PaymentMethods({bank,home=false,donationNote,germanyPaymentNote}:{bank:PaymentBank;home?:boolean;donationNote?:string|null;germanyPaymentNote?:string|null}) {
 return <div className="rainca-payment-grid">
   <article className="rainca-payment-card">
     <div className="payment-card-top"><div><span className="payment-kicker">ANËTARËSIA VJETORE</span><h3>Pagesa e anëtarësisë</h3></div><div className="payment-price">100 <em>CHF</em></div></div>
     <p>Tarifa është e njëjtë për të gjithë anëtarët.</p>
     {bank.originalInvoice ? <div className="payment-qr-area">
       <div className="payment-qr-crop"><img src={paymentSource.membershipInvoice} alt="Swiss QR për anëtarësinë 100 CHF të Shoqatës Rainca" loading="lazy"/></div>
       <div><h4>Swiss QR</h4><p>Skano kodin me aplikacionin e bankës ose hap fletëpagesën origjinale për ta ruajtur dhe përdorur në e-banking.</p><a className="payment-button secondary" href={paymentSource.membershipInvoice} target="_blank" rel="noopener noreferrer">Hap fletëpagesën ↗</a><a className="payment-download" href={paymentSource.membershipInvoice} download="Shoqata-Rainca-Anetaresia-100-CHF.jpeg">Shkarko fletëpagesën</a></div>
     </div>:<p className="payment-caution">Të dhënat bankare janë ndryshuar nga administratori. QR-ja e vjetër nuk shfaqet; përdor transferin bankar.</p>}
     <details className="payment-bank-details" open><summary>Transfer bankar · të dhënat</summary>
       <dl><CopyField label="Përfituesi" value={bank.beneficiary}/>{bank.address&&<div className="payment-static-row"><dt>Adresa e përfituesit</dt><dd>{bank.address}</dd></div>}<CopyField label="IBAN" value={bank.iban} copyValue={bank.iban.replace(/\s/g,"")}/>{bank.bankName&&<div className="payment-static-row"><dt>Banka</dt><dd>{bank.bankName}</dd></div>}{bank.bic&&<CopyField label="BIC / SWIFT" value={bank.bic}/>}
       {bank.bankAddress&&<div className="payment-static-row"><dt>Adresa e bankës</dt><dd>{bank.bankAddress}</dd></div>}
       <div className="payment-static-row"><dt>Përshkrimi i pagesës</dt><dd>Anëtarësia – emri dhe mbiemri – viti</dd></div></dl>
       <p>Vendos emrin, mbiemrin dhe vitin e anëtarësisë, që arkëtari ta identifikojë pagesën. Nga jashtë Zvicrës, kontrollo tarifat dhe zgjidh CHF nëse banka e lejon.</p>
       {germanyPaymentNote&&<p>{germanyPaymentNote}</p>}
     </details>
     <small className="payment-caution">Kontrollo përfituesin, IBAN-in dhe shumën para konfirmimit. Pagesa regjistrohet nga administratori, jo automatikisht nga faqja.</small>
   </article>
   <article className="rainca-payment-card payment-donation-card">
     <div className="payment-card-top"><div><span className="payment-kicker">KONTRIBUT VULLNETAR</span><h3>Donacione me TWINT</h3></div><span className="payment-twint">TWINT</span></div>
     <p>Mbështet projektet dhe komunitetin e Raincës me një donacion sipas dëshirës.</p>
     <div className="payment-qr-area payment-twint-area"><img src={paymentSource.twintQr} alt="Kodi origjinal TWINT për donacione i publikuar nga Shoqata Rainca" width={210} height={212} loading="lazy"/><div><h4>Skano ose hap lidhjen</h4><p>Për përdoruesit e TWINT në Zvicër. Shuma e donacionit zgjidhet sipas dëshirës në platformën e pagesës.</p><a className="payment-button" href={paymentSource.twintUrl} target="_blank" rel="noopener noreferrer">Dhuro me TWINT ↗</a></div></div>
     <p className="payment-caution">QR-ja dhe lidhja janë nga njoftimi i Shoqatës më {paymentSource.twintNoticeDate}. Aktiviteti aktual i lidhjes nuk është verifikuar; kontrollo që përfituesi të jetë Shoqata Rainca para pagesës.</p>
     <div className="payment-donation-bank"><h4>Donacion me transfer bankar</h4><p>Përdor të dhënat bankare të mësipërme dhe shkruaj “Donacion – emri dhe mbiemri” në përshkrim. Donacioni nuk zëvendëson tarifën vjetore.</p>{donationNote&&<p>{donationNote}</p>}</div>
     {home&&<Link className="payment-download" href="/donacionet">Shiko faqen e donacioneve →</Link>}
   </article>
 </div>;
}
