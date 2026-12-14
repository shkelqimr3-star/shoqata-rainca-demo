"use client";

import { useState } from "react";
import Link from "next/link";
import { HistoricalMembership } from "@/components/HistoricalRainca";
import type { PaymentYear } from "@/data/member-records";

export type MembershipYearSummary = {
  year: PaymentYear;
  paid: number;
  amountCHF: number;
};

type Metric = "paid" | "amount";

const decimal = new Intl.NumberFormat("de-CH");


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
  const valueFor = (item: MembershipYearSummary) => metric === "paid" ? item.paid : item.amountCHF;
  const maxValue = Math.max(1, ...years.map(valueFor));
  const step = metric === "paid" ? 50 : 5000;
  const ceiling = Math.max(step, Math.ceil(maxValue / step) * step);
  const x = (index: number) => 46 + (index / Math.max(1, years.length - 1)) * 284;
  const y = (value: number) => 122 - (value / ceiling) * 92;
  const points = years.map((item, index) => ({...item, value: valueFor(item), x: x(index), y: y(valueFor(item))}));
  const line = points.map((point,index) => (index === 0 ? "M " : "L ") + point.x + " " + point.y).join(" ");
  const area = line + " L " + x(years.length - 1) + " 122 L 46 122 Z";
  const ratio = totalMembers > 0 ? Math.min(1, Math.max(0, current.paid / totalMembers)) : 0;
  const pct = Math.round(ratio * 100);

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

        <div className="insights-panel insights-combined">
          <div className="insights-chart-column">
            <div className="insights-panel-top">
              <div>
                <span className="insights-kicker">GRAFIK INTERAKTIV</span>
                <h3>Zhvillimi ndër vite</h3>
              </div>
              <div className="insights-metric-switch" role="group" aria-label="Zgjidh llojin e grafikut">
                <button type="button" className={metric === "paid" ? "active" : ""} onClick={() => setMetric("paid")} aria-pressed={metric === "paid"}>Anëtarë</button>
                <button type="button" className={metric === "amount" ? "active" : ""} onClick={() => setMetric("amount")} aria-pressed={metric === "amount"}>CHF</button>
              </div>
            </div>
            <div className="insights-line-selected" aria-live="polite">
              <div><strong>{decimal.format(valueFor(current))}{metric === "amount" && <em> CHF</em>}</strong><small>{metric === "paid" ? "Anëtarë me pagesë" : "Shuma e shënuar në listë"}</small></div>
              <span>{selectedYear}</span>
            </div>
            <svg className="insights-line-svg" viewBox="0 0 360 138" aria-hidden="true">
              {[ceiling, ceiling / 2, 0].map(tick => <g key={tick}><line x1="46" y1={y(tick)} x2="330" y2={y(tick)} className="insights-line-grid" /><text x="35" y={y(tick) + 3.5} textAnchor="end" className="insights-axis-label">{metric === "amount" && tick >= 1000 ? (tick / 1000) + "k" : decimal.format(tick)}</text></g>)}
              <path d={area} className="insights-line-area" />
              <path d={line} className="insights-line-path" />
              {points.map(point => <g key={point.year}>
                <circle cx={point.x} cy={point.y} r={selectedYear === point.year ? 6.5 : 4.5} className={selectedYear === point.year ? "insights-point active" : "insights-point"}/>
                <text x={point.x} y={point.y - 12} textAnchor="middle" className={selectedYear === point.year ? "insights-point-label active" : "insights-point-label"}>{decimal.format(point.value)}</text>
                <circle cx={point.x} cy={point.y} r="18" fill="transparent" style={{cursor:"pointer"}} onClick={() => setSelectedYear(point.year)}/>
              </g>)}
            </svg>
            <div className="insights-year-controls" role="group" aria-label="Zgjidh vitin">
              {years.map(item => <button type="button" key={item.year} className={selectedYear === item.year ? "active" : ""} aria-pressed={selectedYear === item.year} onClick={() => setSelectedYear(item.year)} aria-label={item.year + ": " + decimal.format(valueFor(item)) + (metric === "amount" ? " CHF të regjistruara" : " anëtarë me pagesë")}>{item.year}</button>)}
            </div>
            <p className="insights-line-hint">Zgjidh një vit ose kliko mbi një pikë të grafikut.</p>
          </div>
          <div className="insights-detail insights-ring-detail" aria-live="polite">
            <div className="insights-ring-heading"><span className="insights-detail-kicker">PASQYRA E VITIT</span><strong>{selectedYear}</strong></div>
            <div className="insights-ring-body">
              <svg viewBox="0 0 132 132" className="insights-ring-svg" role="img" aria-label={pct + "% e listës aktuale me pagesë të regjistruar"}>
                <circle cx="66" cy="66" r="52" fill="none" stroke="#416653" strokeWidth="12"/>
                <circle cx="66" cy="66" r="52" fill="none" stroke="#b3d6b9" strokeWidth="12" pathLength="100" strokeDasharray={String(ratio * 100) + " 100"} transform="rotate(-90 66 66)" strokeLinecap="round" className="insights-ring-fill"/>
                <text x="66" y="66" textAnchor="middle" className="insights-ring-pct">{pct}%</text>
                <text x="66" y="83" textAnchor="middle" className="insights-ring-label">Me pagesë</text>
              </svg>
              <div className="insights-ring-counts">
                <div><small>Me pagesë</small><strong>{decimal.format(current.paid)}</strong></div>
                <div><small>Pa pagesë pozitive të regjistruar</small><strong>{decimal.format(Math.max(0,totalMembers-current.paid))}</strong></div>
                <span>Gjithsej: {decimal.format(totalMembers)} në listën aktuale</span>
              </div>
            </div>
            <div className="insights-ring-amount"><span>Shuma e shënuar në listë</span><strong>{decimal.format(current.amountCHF)} CHF</strong></div>
            <Link href="/antaret" className="insights-detail-link">Shiko listën e anëtarëve <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
        <HistoricalMembership />
        <p className="insights-note">* Përqindjet krahasohen me listën aktuale, jo me numrin historik të anëtarëve. Shumat janë regjistrime në listë, përfshirë përditësimet e administratorit, jo arkëtime të konfirmuara në bankë.</p>
      </div>
    </section>
  );
}
