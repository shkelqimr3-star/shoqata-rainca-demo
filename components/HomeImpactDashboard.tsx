"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Membership = { year: number; paid: number; amountCHF: number };
type Finance = { year: number; fundCHF: number | null; incomeCHF: number | null; expensesCHF: number | null; label: string };

const number = new Intl.NumberFormat("de-CH", { maximumFractionDigits: 2 });

export default function HomeImpactDashboard({ membership, finance, totalMembers }: { membership: Membership[]; finance: Finance[]; totalMembers: number }) {
  const [mode, setMode] = useState<"membership" | "finance">("membership");
  const records = mode === "membership" ? membership : finance;
  const [memberYear, setMemberYear] = useState(membership.at(-1)?.year || 2026);
  const [financeYear, setFinanceYear] = useState(finance[0]?.year || 2025);
  const selectedYear = mode === "membership" ? memberYear : financeYear;
  const membershipRow = membership.find((row) => row.year === memberYear) || membership.at(-1);
  const financeRow = finance.find((row) => row.year === financeYear) || finance[0];
  const values = useMemo(() => mode === "membership" ? membership.map((row) => row.paid) : finance.map((row) => row.expensesCHF ?? row.fundCHF ?? row.incomeCHF ?? 0), [mode, membership, finance]);
  const max = Math.max(1, ...values);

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
            <span className="impact-dashboard-source">Burime të dokumentuara · jo vlera të sajuara</span>
          </div>
          <div className="impact-dashboard-grid">
            <div className="impact-chart" key={mode}>
              <div className="impact-bars" role="img" aria-label={mode === "membership" ? "Anëtarët me pagesë sipas viteve" : "Vlerat financiare sipas viteve"}>
                {records.map((record, index) => {
                  const recordValue = values[index];
                  const active = selectedYear === record.year;
                  return <button key={record.year} type="button" className={active ? "active" : ""} onClick={() => mode === "membership" ? setMemberYear(record.year) : setFinanceYear(record.year)} aria-label={`${record.year}: ${number.format(recordValue)}`}>
                    <span>{number.format(recordValue)}</span><i style={{ height: `${Math.max(8, recordValue / max * 100)}%`, animationDelay: `${index * 70}ms` }} /><small>{record.year}</small>
                  </button>;
                })}
              </div>
              <p>{mode === "membership" ? "Numri i anëtarëve me një pagesë pozitive të regjistruar në listën burimore." : "Për secilin vit shfaqet shpenzimi i dokumentuar; kur mungon, përdoret gjendja ose e hyra e dokumentuar."}</p>
            </div>
            <div className="impact-detail" aria-live="polite">
              <span className="impact-detail-year">{selectedYear}</span>
              {mode === "membership" && membershipRow ? <>
                <small>Me pagesë të regjistruar</small><strong>{number.format(membershipRow.paid)}</strong>
                <div className="impact-progress"><i style={{ width: `${Math.min(100, membershipRow.paid / Math.max(1, totalMembers) * 100)}%` }} /></div>
                <p>{Math.round(membershipRow.paid / Math.max(1, totalMembers) * 100)}% e listës aktuale · {number.format(membershipRow.amountCHF)} CHF të shënuara.</p>
                <Link href="/antaret">Shiko listën e anëtarëve <b>↗</b></Link>
              </> : financeRow ? <>
                <small>{financeRow.label}</small><strong>{financeRow.fundCHF !== null ? `${number.format(financeRow.fundCHF)} CHF` : financeRow.expensesCHF !== null ? `${number.format(financeRow.expensesCHF)} CHF` : "—"}</strong>
                <div className="impact-finance-mini"><span><small>Të hyra</small><b>{financeRow.incomeCHF === null ? "—" : `${number.format(financeRow.incomeCHF)} CHF`}</b></span><span><small>Shpenzime</small><b>{financeRow.expensesCHF === null ? "—" : `${number.format(financeRow.expensesCHF)} CHF`}</b></span></div>
                <p>Mungesa e një shifre paraqitet me “—”, jo me zero.</p>
                <Link href="/transparenca">Hap dashboard-in financiar <b>↗</b></Link>
              </> : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
