"use client";

import { useState } from "react";

export default function ProjectProposalForm() {
  const [state, setState] = useState<"idle"|"sending"|"success"|"error">("idle");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("sending");
    const form = event.currentTarget;
    const response = await fetch("/api/proposals", { method: "POST", body: new FormData(form) }).catch(() => null);
    if (response?.ok) { setState("success"); form.reset(); } else setState("error");
  }
  return <form className="proposal-form" onSubmit={submit}>
    <div className="proposal-form-grid"><label><span>Emri dhe mbiemri *</span><input name="fullName" required maxLength={120}/></label><label><span>Email *</span><input name="email" type="email" required maxLength={160}/></label><label><span>Telefoni</span><input name="phone" type="tel" maxLength={50}/></label><label><span>Kategoria *</span><select name="category" required defaultValue=""><option value="" disabled>Zgjidh kategorinë</option><option>Infrastrukturë</option><option>Arsim</option><option>Rini & Sport</option><option>Humanitare</option><option>Komunitet</option><option>Kulturë</option><option>Tjetër</option></select></label></div>
    <label><span>Titulli i propozimit *</span><input name="title" required maxLength={160}/></label>
    <label><span>Vendndodhja ose zona</span><input name="location" maxLength={180} placeholder="Mos vendos koordinata nëse nuk i di saktë"/></label>
    <label><span>Përshkrimi *</span><textarea name="description" required minLength={30} maxLength={2500} rows={7} placeholder="Përshkruaj problemin, zgjidhjen dhe kush përfiton…"/></label>
    <label className="proposal-honeypot" aria-hidden="true"><span>Website</span><input name="website" tabIndex={-1} autoComplete="off"/></label>
    <label className="proposal-consent"><input name="consent" type="checkbox" required/><span>Pranoj që këto të dhëna t’i dërgohen Shoqatës Rainca vetëm për shqyrtimin e propozimit. Propozimi nuk publikohet automatikisht.</span></label>
    <button type="submit" disabled={state === "sending"}>{state === "sending" ? "Duke dërguar…" : "Dërgo propozimin"}<span>↗</span></button>
    <div className="proposal-status" aria-live="polite">{state === "success" && <p className="success">Propozimi u dërgua me sukses. Shoqata mund t’ju kontaktojë për hollësi.</p>}{state === "error" && <p className="error">Propozimi nuk u dërgua. Kontrollo fushat dhe provo përsëri.</p>}</div>
  </form>;
}
