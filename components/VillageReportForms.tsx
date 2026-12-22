"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { MAX_REPORT_PHOTO_BYTES, isReportStatus, reportCategories, reportDate, reportStatuses } from "@/lib/village-report-fields";
import type { ReportStatus } from "@/lib/village-report-fields";

const errors: Record<string, string> = {
  fields: "Kontrollo të dhënat e formularit.",
  size: "Fotografia duhet të jetë deri në 2 MB.",
  photo: "Zgjidh një fotografi në format JPG, PNG ose WebP.",
  busy: "Ka shumë raportime për momentin. Provo pas pak.",
  unavailable: "Raportimi nuk u regjistrua. Provo përsëri."
};

function ReportForm({ onReceipt }: { onReceipt: (receipt: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");
  const nonce = useRef("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const photo = fields.get("photo");
    if (photo instanceof File && photo.size > MAX_REPORT_PHOTO_BYTES) {
      setError(errors.size);
      return;
    }
    nonce.current ||= crypto.randomUUID();
    fields.set("nonce", nonce.current);
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/raportime", { method: "POST", body: fields });
      const body = await response.json();
      if (!response.ok || typeof body.receipt !== "string") {
        setError(errors[body.error] ?? errors.unavailable);
        return;
      }
      setReceipt(body.receipt);
      onReceipt(body.receipt);
      nonce.current = "";
      form.reset();
    } catch {
      setError(errors.unavailable);
    } finally {
      setBusy(false);
    }
  }

  return <form className="proposal-form report-form" onSubmit={submit}>
    <h2>Dërgo një raportim</h2>
    <label><span>Kategoria</span><select name="category" defaultValue="" required>
      <option value="" disabled>Zgjidh kategorinë…</option>
      {Object.entries(reportCategories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
    </select></label>
    <label><span>Titulli</span><input name="title" minLength={5} maxLength={100} required placeholder="p.sh. Llambë e fikur pranë shkollës" /></label>
    <label><span>Vendndodhja në Raincë</span><input name="location" minLength={3} maxLength={160} required placeholder="Rruga, lagjja ose një pikë orientimi" /></label>
    <label><span>Përshkrimi</span><textarea name="description" rows={5} minLength={15} maxLength={1500} required placeholder="Çfarë ke vërejtur dhe prej kur?" /></label>
    <label><span>Fotografi (opsionale)</span><input name="photo" type="file" accept="image/jpeg,image/png,image/webp" aria-describedby="report-photo-hint" />
      <small id="report-photo-hint">JPG, PNG ose WebP deri në 2 MB. Shmang fotografitë ku dallohen persona ose targa.</small>
    </label>
    <label><span>Email për sqarime (opsional)</span><input name="email" type="email" autoComplete="email" maxLength={160} /></label>
    <label className="proposal-honeypot" aria-hidden="true"><span>Faqja personale</span><input name="website" tabIndex={-1} autoComplete="off" /></label>
    <label className="admin-check"><input name="consent" type="checkbox" required />
      <span>Pranoj që Shoqata t’i përdorë këto të dhëna për shqyrtimin e raportimit.</span>
    </label>
    <button type="submit" disabled={busy}>{busy ? "Duke dërguar…" : "Dërgo raportimin"} <span aria-hidden="true">↗</span></button>
    {error && <p className="report-error" role="alert">{error}</p>}
    {receipt && <div className="report-receipt" role="status">
      <strong>Raportimi u pranua</strong>
      <p>Ruaje kodin për të kontrolluar statusin më vonë.</p>
      <code>{receipt}</code>
    </div>}
  </form>;
}

function ReportLookup({ lastReceipt }: { lastReceipt: string }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<{ status: ReportStatus; updatedAt: string } | null>(null);

  async function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage("");
    setResult(null);
    try {
      const receipt = new FormData(event.currentTarget).get("receipt");
      const response = await fetch("/api/raportime/status", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ receipt })
      });
      const payload = await response.json();
      if (response.ok && isReportStatus(payload.status) && typeof payload.updatedAt === "string") {
        setResult(payload);
      } else {
        setMessage(payload.error === "missing" ? "Nuk u gjet raportim me këtë kod."
          : payload.error === "fields" ? "Kontrollo kodin e plotë të raportimit." : "Statusi nuk u ngarkua. Provo përsëri.");
      }
    } catch {
      setMessage("Statusi nuk u ngarkua. Provo përsëri.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="proposal-form report-form" id="statusi" onSubmit={check}>
    <h2>Kontrollo statusin</h2>
    <label><span>Kodi i raportimit</span>
      <input key={lastReceipt} name="receipt" defaultValue={lastReceipt} maxLength={36} required autoComplete="off" spellCheck={false} autoCapitalize="off" />
    </label>
    <button type="submit" disabled={busy}>{busy ? "Duke kontrolluar…" : "Kontrollo statusin"}</button>
    {message && <p className="report-error" role="alert">{message}</p>}
    {result && <p className="report-receipt" role="status">
      <strong>{reportStatuses[result.status]}</strong><br />Përditësuar më {reportDate.format(new Date(result.updatedAt))}
    </p>}
  </form>;
}

export default function VillageReportForms() {
  const [lastReceipt, setLastReceipt] = useState("");
  return <div className="village-report-grid">
    <ReportForm onReceipt={setLastReceipt} />
    <div><ReportLookup key={lastReceipt} lastReceipt={lastReceipt} /></div>
  </div>;
}
