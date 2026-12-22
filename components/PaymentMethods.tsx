"use client";
import {useState} from "react";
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
 const [mode,setMode]=useState<"membership"|"donation">(home?"membership":"donation");
 const membership=mode==="membership";
 return <article id={home ? "menyrat-e-pageses" : undefined} className="rainca-payment-card rainca-payment-combined">
   <div className="payment-combined-heading"><div><span className="payment-kicker">KONTRIBUO PËR RAINCËN</span><h3>Mënyrat e pagesës</h3></div><div className="payment-price">{membership?<>100 <em>CHF/vit</em></>:<em>Vullnetare</em>}</div></div>
   <div className="payment-mode-switch" role="group" aria-label="Qëllimi i pagesës">
     <button type="button" aria-pressed={membership} onClick={()=>setMode("membership")}>Anëtarësia <small>100 CHF</small></button>
     <button type="button" aria-pressed={!membership} onClick={()=>setMode("donation")}>Donacione <small>TWINT</small></button>
   </div>
   {membership ? <>
     <p>Tarifa vjetore është e njëjtë për të gjithë anëtarët.</p>
     {bank.originalInvoice ? <div className="payment-qr-area">
       <div className="payment-qr-crop"><img src={paymentSource.membershipInvoice} alt="Swiss QR për anëtarësinë 100 CHF të Shoqatës Rainca" loading="lazy"/></div>
       <div><h4>Swiss QR · 100 CHF</h4><p>Skano me aplikacionin e bankës ose përdor fletëpagesën në e-banking.</p><a className="payment-button secondary" href={paymentSource.membershipInvoice} target="_blank" rel="noopener noreferrer">Hap fletëpagesën ↗</a><a className="payment-download" href={paymentSource.membershipInvoice} download="Shoqata-Rainca-Anetaresia-100-CHF.jpeg">Shkarko fletëpagesën</a></div>
     </div>:<p className="payment-caution">Të dhënat bankare janë ndryshuar nga administratori. QR-ja e vjetër nuk shfaqet; përdor transferin bankar.</p>}
   </>:<>
     <p>Mbështet Raincën me një donacion sipas dëshirës. Donacioni nuk zëvendëson anëtarësinë.</p>
     <div className="payment-qr-area payment-twint-area"><img src={paymentSource.twintQr} alt="Kodi origjinal TWINT për donacione i publikuar nga Shoqata Rainca" width={210} height={212} loading="lazy"/><div><h4>Donacione me TWINT</h4><p>Skano kodin ose hap lidhjen dhe zgjidh shumën e donacionit.</p><a className="payment-button" href={paymentSource.twintUrl} target="_blank" rel="noopener noreferrer">Dhuro me TWINT ↗</a></div></div>
     {donationNote&&<p>{donationNote}</p>}
   </>}
   <details key={mode} className="payment-bank-details">
     <summary><span>Transfer bankar · IBAN dhe BIC</span><span className="payment-details-indicator" aria-hidden="true"/></summary>
     <dl><CopyField label="Përfituesi" value={bank.beneficiary}/>{bank.address&&<div className="payment-static-row"><dt>Adresa e përfituesit</dt><dd>{bank.address}</dd></div>}<CopyField label="IBAN" value={bank.iban} copyValue={bank.iban.replace(/\s/g,"")}/>{bank.bankName&&<div className="payment-static-row"><dt>Banka</dt><dd>{bank.bankName}</dd></div>}{bank.bic&&<CopyField label="BIC / SWIFT" value={bank.bic}/>}
       {bank.bankAddress&&<div className="payment-static-row"><dt>Adresa e bankës</dt><dd>{bank.bankAddress}</dd></div>}
       <div className="payment-static-row"><dt>Përshkrimi i pagesës</dt><dd>{membership?"Anëtarësia – emri dhe mbiemri – viti":"Donacion – emri dhe mbiemri"}</dd></div></dl>
     <p>{membership?"Vendos emrin, mbiemrin dhe vitin e anëtarësisë, që arkëtari ta identifikojë pagesën.":"Vendos emrin dhe mbiemrin në përshkrimin e donacionit."} Nga jashtë Zvicrës, kontrollo tarifat dhe zgjidh CHF nëse banka e lejon.</p>
     {germanyPaymentNote&&<p>{germanyPaymentNote}</p>}
   </details>
   <small className="payment-caution">{membership?"Kontrollo përfituesin, IBAN-in dhe shumën para konfirmimit. Pagesa regjistrohet nga administratori, jo automatikisht nga faqja.":<>QR-ja dhe lidhja TWINT janë nga njoftimi i Shoqatës më {paymentSource.twintNoticeDate}. Aktiviteti aktual i lidhjes nuk është verifikuar; kontrollo që përfituesi të jetë Shoqata Rainca para pagesës.</>}</small>
 </article>;
}
