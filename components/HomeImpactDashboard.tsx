"use client";

import Link from "next/link";
import { useState } from "react";

type Membership = { year: number; paid: number; recorded: number; amountCHF: number | null };
type Finance = { year: number; fundCHF: number | null; incomeCHF: number | null; expensesCHF: number | null; label: string };

const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const format = (value: number) => number.format(value).replaceAll(",", "’");
const financeMetrics = { fundCHF: "Gjendja e fondit", incomeCHF: "Të hyrat vjetore", expensesCHF: "Shpenzimet vjetore" } as const;

export default function HomeImpactDashboard({ membership, finance, totalMembers, currentYear }: { membership: Membership[]; finance: Finance[]; totalMembers: number; currentYear: number }) {
  const [mode, setMode] = useState<"membership" | "finance">("membership");
  const records = mode === "membership" ? membership : finance;
  const [memberYear, setMemberYear] = useState(currentYear);
  const [financeYear, setFinanceYear] = useState(finance[0]?.year || 2025);
  const [metric, setMetric] = useState<keyof typeof financeMetrics>("fundCHF");
  const selectedYear = mode === "membership" ? memberYear : financeYear;
  const membershipRow = membership.find((row) => row.year === memberYear) || membership.at(-1);
  const financeRow = finance.find((row) => row.year === financeYear) || finance[0];
  const values = mode === "membership" ? membership.map((row) => row.recorded > 0 ? row.paid : null) : finance.map((row) => row[metric]);
  const max = Math.max(1, ...values.map((value) => value ?? 0));

  return (
    <section className="home-impact-section" aria-labelledby="home-impact-title">
      <div className="premium-shell" data-reveal>
        <div className="home-section-heading">
          <div><span className="premium-eyebrow">NDIKIMI NË SHIFRA</span><h2 id="home-impact-title">Të dhëna që tregojnë punën.</h2></div>
          <p>Një pamje e përmbledhur e anëtarësisë dhe financave të dokumentuara. Hollësitë, burimet dhe kufizimet janë te faqet përkatëse.</p>
        </div>
        <div className="impact-dashboard">
          <div className="impact-dashboard-top">
            <div className="impact-mode-switch" role="group" aria-label="Zgjidh llojin e të dhënave">
              <button type="button" className={mode === "membership" ? "active" : ""} aria-pressed={mode === "membership"} onClick={() => setMode("membership")}>Anëtarësia</button>
              <button type="button" className={mode === "finance" ? "active" : ""} aria-pressed={mode === "finance"} onClick={() => setMode("finance")}>Financat</button>
            </div>
            {mode === "finance" && <label className="impact-metric"><span>Zëri financiar</span><select value={metric} onChange={(event) => setMetric(event.target.value as keyof typeof financeMetrics)}>{Object.entries(financeMetrics).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>}
          </div>
          <div className="impact-dashboard-grid">
            <div className="impact-chart" key={mode === "membership" ? mode : metric}>
              <div className="impact-bars" role="group" aria-label={mode === "membership" ? "Anëtarët me pagesë sipas viteve" : financeMetrics[metric]}>
                {records.map((record, index) => {
                  const recordValue = values[index];
                  const active = selectedYear === record.year;
                  return <button key={record.year} type="button" className={active ? "active" : ""} aria-pressed={active} onClick={() => mode === "membership" ? setMemberYear(record.year) : setFinanceYear(record.year)} aria-label={`${record.year}: ${recordValue === null ? "Pa të dhëna" : format(recordValue)}`}>
                    <span>{recordValue === null ? "—" : format(recordValue)}</span>{recordValue === null ? <span/> : <i style={{ height: `${recordValue / max * 100}%`, animationDelay: `${index * 45}ms` }} />}<small>{record.year}</small>
                  </button>;
                })}
              </div>
              <p>{mode === "membership" ? "Anëtarët me pagesë pozitive të regjistruar në listën burimore." : "Vlerat e dokumentuara në CHF. Shenja “—” tregon një shifër që mungon."}</p>
            </div>
            <div className="impact-detail" aria-live="polite">
              <span className="impact-detail-year">{selectedYear}</span>
              {mode === "membership" && membershipRow ? <>
                <small>Me pagesë të regjistruar</small><strong>{format(membershipRow.paid)}</strong>
                {membershipRow.recorded > 0 ? <><div className="impact-progress"><i style={{ width: `${Math.min(100, membershipRow.paid / Math.max(1, totalMembers) * 100)}%` }} /></div><p>{Math.round(membershipRow.paid / Math.max(1, totalMembers) * 100)}% e listës aktuale · {membershipRow.amountCHF === null ? "—" : format(membershipRow.amountCHF) + " CHF"} të shënuara.</p></> : <p>Ende nuk ka shuma të regjistruara për {membershipRow.year}.</p>}
                <Link href="/antaret">Shiko listën e anëtarëve <b>↗</b></Link>
              </> : financeRow ? <>
                <small>{financeMetrics[metric]}</small><strong>{financeRow[metric] === null ? "—" : `${format(financeRow[metric])} CHF`}</strong>
                <p>{financeRow.label}</p>
                <Link href="/transparenca">Hap dashboard-in financiar <b>↗</b></Link>
              </> : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
