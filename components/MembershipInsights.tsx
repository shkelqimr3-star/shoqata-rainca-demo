"use client";

import { useState } from "react";
import Link from "next/link";
import type { PaymentYear } from "@/data/member-records";

export type MembershipYearSummary = {
  year: PaymentYear;
  paid: number;
  amountCHF: number;
};

type Metric = "paid" | "amount";

const decimal = new Intl.NumberFormat("de-CH");
const compact = new Intl.NumberFormat("de-CH", {
  notation: "compact",
  maximumFractionDigits: 1
});

export default function MembershipInsights({
  years,
  totalMembers,
  updatedAt
}: {
  years: MembershipYearSummary[];
  totalMembers: number;
  updatedAt: string;
}) {
  const [selectedYear, setSelectedYear] = useState<PaymentYear>("2026");
  const [metric, setMetric] = useState<Metric>("paid");
  const current = years.find((item) => item.year === selectedYear) || years[years.length - 1];
  const latest = years.find((item) => item.year === "2026") || years[years.length - 1];
  const peak = Math.max(1, ...years.map((item) => metric === "paid" ? item.paid : item.amountCHF));
  const pct = totalMembers > 0 ? Math.round((current.paid / totalMembers) * 100) : 0;

  return (
    <section className="section rainca-insights" id="statistikat" aria-labelledby="insights-heading">
      <div className="shell">
        <div className="insights-heading">
          <div>
            <span className="eyebrow">TRANSPARENCA NË SHIFRA</span>
            <h2 id="insights-heading">Anëtarësia në shifra.</h2>
            <p>Një pasqyrë interaktive e regjistrimeve për vitet 2023–2026.</p>
          </div>
          <div className="insights-heading-mark" aria-hidden="true">
            <span>R</span><small>2010 — 2026</small>
          </div>
        </div>

        <div className="insights-stat-grid">
          <div className="insights-stat">
            <span className="insights-stat-icon" aria-hidden="true">01</span>
            <small>Anëtarë të regjistruar</small>
            <strong>{decimal.format(totalMembers)}</strong>
            <span>Lista e përditësuar më {updatedAt}</span>
          </div>
          <div className="insights-stat">
            <span className="insights-stat-icon" aria-hidden="true">02</span>
            <small>Me pagesë të regjistruar në 2026</small>
            <strong>{decimal.format(latest.paid)}</strong>
            <span>Nga të dhënat e anëtarësisë</span>
          </div>
          <div className="insights-stat insights-stat-accent">
            <span className="insights-stat-icon" aria-hidden="true">03</span>
            <small>Tarifa standarde vjetore</small>
            <strong>100 <em>CHF</em></strong>
            <span>E njëjtë për të gjithë</span>
          </div>
        </div>

        <div className="insights-panel">
          <div className="insights-chart-column">
            <div className="insights-panel-top">
              <div>
                <span className="insights-kicker">GRAFIK INTERAKTIV</span>
                <h3>Regjistrimet sipas vitit</h3>
              </div>
              <div className="insights-metric-switch" role="group" aria-label="Zgjidh llojin e grafikut">
                <button type="button" className={metric === "paid" ? "active" : ""} onClick={() => setMetric("paid")} aria-pressed={metric === "paid"}>Anëtarë</button>
                <button type="button" className={metric === "amount" ? "active" : ""} onClick={() => setMetric("amount")} aria-pressed={metric === "amount"}>CHF</button>
              </div>
            </div>

            <div className="insights-chart" role="group" aria-label="Zgjidh vitin nga grafiku">
              {years.map((item) => {
                const value = metric === "paid" ? item.paid : item.amountCHF;
                const height = Math.max(3, (value / peak) * 100);
                const selected = item.year === selectedYear;
                return (
                  <button
                    className={"insights-chart-item" + (selected ? " selected" : "")}
                    type="button"
                    key={item.year}
                    aria-pressed={selected}
                    aria-label={item.year + ": " + decimal.format(value) + (metric === "amount" ? " CHF të regjistruara" : " anëtarë me pagesë")}
                    onClick={() => setSelectedYear(item.year)}
                  >
                    <span className="insights-chart-value">{metric === "paid" ? decimal.format(value) : compact.format(value)}</span>
                    <span className="insights-chart-track">
                      <span className="insights-chart-bar" style={{ height: String(height) + "%" }} />
                    </span>
                    <span className="insights-chart-year">{item.year}</span>
                  </button>
                );
              })}
            </div>
            <div className="insights-chart-bottom">
              <span><span className="insights-legend-dot" /> Viti i zgjedhur</span>
              <span>Kliko mbi një shtyllë për hollësi</span>
            </div>
          </div>

          <div className="insights-detail" aria-live="polite">
            <span className="insights-detail-kicker">PASQYRA E VITIT</span>
            <strong className="insights-detail-year">{selectedYear}</strong>
            <div className="insights-detail-divider" />
            <p>Anëtarë me pagesë të regjistruar</p>
            <strong className="insights-detail-number">{decimal.format(current.paid)}<small> / {decimal.format(totalMembers)}</small></strong>
            <div className="insights-progress" aria-label={String(pct) + "% e anëtarëve me pagesë"}>
              <span style={{ width: String(Math.min(100, pct)) + "%" }} />
            </div>
            <span className="insights-detail-percent">{pct}% e anëtarëve në listë</span>
            <div className="insights-detail-amount">
              <span>Shuma e shënuar në listë</span>
              <strong>{decimal.format(current.amountCHF)} CHF</strong>
            </div>
            <Link href="/antaret" className="insights-detail-link">Shiko listën e anëtarëve <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
        <p className="insights-note">* Këto janë regjistrime të anëtarësisë, jo raport financiar i arkëtimeve. Shumat përfshijnë vetëm vlerat e shënuara në listë dhe përditësimet e administratorit.</p>
      </div>
    </section>
  );
}
