"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { HistoricalFinance } from "@/components/HistoricalRainca";

export type PublicFinancialReport = {
  id: string;
  year: number;
  title: string;
  income: number | null;
  expenses: number | null;
  note: string | null;
  pdfUrl: string | null;
};
export type PublicFinancialEntry = {
  id: string;
  year: number;
  entryDate: string;
  title: string;
  category: string;
  direction: "IN" | "OUT";
  amount: number;
  currency: string;
  documentUrl: string | null;
};
export type PublicMembershipYear = { year: number; membersWithPayment: number; recordedCHF: number | null };
export type SourceSnapshot = {
  readonly year: number;
  readonly sourceTitle: string;
  readonly sourceAttribution: string;
  readonly figuresStatus: string;
  readonly annualIncomeCHF?: number;
  readonly membershipIncomeCHF?: number;
  readonly annualExpensesCHF?: number;
  readonly endingBalanceCHF?: number;
  readonly endingDate?: string;
  readonly highlights: ReadonlyArray<{readonly label:string; readonly amount:number; readonly currency:string}>;
  readonly notes: readonly string[];
  readonly entries: ReadonlyArray<PublicFinancialEntry>;
};

const palette = ["#245c41", "#a73f45", "#85a894", "#d9aa6c", "#67849b", "#9d8dbe", "#c5a399", "#7d9488"];
const franc = (value: number) => new Intl.NumberFormat("de-CH", { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);
const amount = (value: number | null) => value === null ? "—" : franc(value) + " CHF";
// ECB annual average CHF per EUR, series EXR.A.CHF.EUR.SP00.A (2015–2025).
// Do not use a previous year's exchange rate when the selected year has no verified annual rate.
const eurRates: Record<number, number> = {2015:1.0679,2016:1.0902,2017:1.1117,2018:1.1550,2019:1.1124,2020:1.0705,2021:1.0811,2022:1.0047,2023:0.9718,2024:0.9526,2025:0.9370};
function inCHF(item: PublicFinancialEntry): number | null {
  if (item.currency === "CHF") return item.amount;
  const rate = eurRates[item.year];
  return item.currency === "EUR" && rate ? item.amount * rate : null;
}
const chf = (value:number) => franc(Math.round((value + Number.EPSILON)*100)/100) + " CHF";

export default function FinancialDashboard({ reports, entries, membership, sources, embedded = false }: {
  reports: PublicFinancialReport[];
  entries: PublicFinancialEntry[];
  membership: PublicMembershipYear[];
  sources: ReadonlyArray<SourceSnapshot>;
  embedded?: boolean;
}) {
  const years = useMemo(() =>
    Array.from(new Set([...membership.map(item => item.year), ...reports.map(item => item.year), ...entries.map(item => item.year), ...sources.map(item => item.year)]))
      .sort((a, b) => b - a),
  [reports, entries, membership, sources]);
  const [selectedYear, setSelectedYear] = useState<number>(years.find(year => sources.some(source => source.year === year) || reports.some(report => report.year === year) || entries.some(entry => entry.year === year)) ?? years[0] ?? 2023);
  const [direction, setDirection] = useState<"OUT" | "IN">("OUT");
  const [category, setCategory] = useState<string | null>(null);

  const report = reports.find(item => item.year === selectedYear) || null;
  const memberYear = membership.find(item => item.year === selectedYear) || null;
  const selectedSource = sources.find(item => item.year === selectedYear) || null;
  const databaseEntries = entries.filter(item => item.year === selectedYear);
  // A published admin-ledger supersedes the historic snapshot to prevent duplicate expenses.
  const sourceSelected = selectedSource !== null && databaseEntries.length === 0;
  const thisEntries: ReadonlyArray<PublicFinancialEntry> = sourceSelected && selectedSource ? selectedSource.entries : databaseEntries;
  const partialHistorical2022 = selectedYear === 2022 && sourceSelected;
  const filtered = thisEntries.filter(item => item.direction === direction);
  const missingConversion = filtered.some(item => inCHF(item) === null);
  const approximate = filtered.some(item => item.currency === "EUR" && inCHF(item) !== null);
  const grouped = useMemo(() => {
    const totals = new Map<string, number>();
    for (const item of filtered) {
      const converted = inCHF(item);
      if (converted !== null) totals.set(item.category, (totals.get(item.category) || 0) + converted);
    }
    return Array.from(totals, ([name,value]) => ({ name,value })).filter(item => item.value > 0).sort((a,b) => b.value-a.value);
  }, [filtered]);
  const subtotal = grouped.reduce((sum,item) => sum + item.value,0);
  const activeCategory = grouped.find(item=>item.name === category) ?? grouped[0];
  const activeIndex = grouped.findIndex(item=>item.name === activeCategory?.name);
  const spending = thisEntries.filter(item=>item.direction === "OUT");
  const spendingIncomplete = spending.some(item=>inCHF(item) === null);
  const spendingApprox = spending.some(item=>item.currency === "EUR" && inCHF(item) !== null);
  const spendingTotal = spending.length && !spendingIncomplete ? spending.reduce((sum,item)=>sum+(inCHF(item) ?? 0),0) : null;
  const documentedIncome = report?.income ?? selectedSource?.annualIncomeCHF ?? null;
  const documentedExpenses = report?.expenses ?? selectedSource?.annualExpensesCHF ?? null;
  const balance = report?.income != null && report.expenses != null
    ? report.income - report.expenses
    : selectedSource?.endingBalanceCHF ?? null;
  const reportedClosingBalance = report?.income == null && report?.expenses == null && selectedSource?.endingBalanceCHF != null;
  const fundSnapshot = selectedYear === 2025 ? selectedSource?.highlights.find(item=>item.label.includes("fondit")) : undefined;
  const fundValue = fundSnapshot?.amount ?? (reportedClosingBalance ? selectedSource?.endingBalanceCHF : null);
  const primaryAmount = fundValue != null ? fundValue : balance;
  const primaryLabel = fundSnapshot?.label ?? (reportedClosingBalance ? "Gjendja më " + selectedSource?.endingDate : "Diferenca hyrje – dalje");
  const membershipValue = memberYear?.recordedCHF ?? selectedSource?.membershipIncomeCHF ?? (selectedYear===2016 ? selectedSource?.annualIncomeCHF : null) ?? null;

  return (
    <section className="finance-dashboard" aria-labelledby="finance-dashboard-title">
      <div className="finance-topline">
        <div>
          <span className="eyebrow">PANEL FINANCIAR INTERAKTIV</span>
          <h2 id="finance-dashboard-title">Transparencë me shifra të qarta.</h2>
          <p>Shiko si janë përdorur fondet e Shoqatës, sipas viteve dhe kategorive.</p>
        </div>
      </div>
      <div className="finance-year-toolbar">
        <span className="finance-year-label">Zgjidh vitin</span>
        <div className="finance-year-buttons" role="group" aria-label="Viti i raportit">
          {years.map(year => <button key={year} type="button" className={selectedYear === year ? "active" : ""} aria-pressed={selectedYear === year} onClick={() => {setSelectedYear(year);setCategory(null);}}>{year}</button>)}
        </div>
      </div>

      {partialHistorical2022 && <p className="finance-source-caption" role="note"><strong>Pasqyrë e pjesshme · 2022.</strong> Është dokumentuar vetëm një shpenzim për transportin e nxënësve. Nuk kemi raportin vjetor, të hyrat ose gjendjen e fondit.</p>}
      <div className="finance-v3-overview" aria-live="polite">
        <article className="finance-v3-fund">
          <small>{partialHistorical2022 ? "Gjendja e fondit — e padokumentuar" : primaryLabel}</small>
          <strong>{amount(primaryAmount ?? null)}</strong>
          <span>{partialHistorical2022 ? "Nuk ka të dhëna për këtë vit" : fundValue != null ? "Gjendje sipas dokumentit" : "Nuk është gjendja bankare"}</span>
          <div className="finance-v3-fund-members"><small>{memberYear ? "Pagesat e shënuara nga anëtarësia" : "Të hyrat nga anëtarësia sipas raportit"} · {selectedYear}</small><strong>{amount(membershipValue)}</strong>{memberYear && <span>Sipas listës; jo arkëtime bankare të konfirmuara.</span>}</div>
        </article>
        <div className="finance-v3-totals">
          <article><small>{partialHistorical2022 ? "Shpenzimi i dokumentuar" : "Shpenzimet e listuara"}</small><strong>{spendingTotal !== null ? (spendingApprox ? "≈ " : "") + chf(spendingTotal) : "—"}</strong><span>{spendingIncomplete ? "Mungon kursi i këmbimit" : "Bruto, sipas zërave të dokumentuar"}</span></article>
          <article><small>Të hyrat sipas raportit</small><strong>{amount(documentedIncome)}</strong><span>Vetëm shifra të dokumentuara</span></article>
        </div>
      </div>
      <article className="finance-panel finance-v3-categories">
        <div className="finance-panel-heading"><div><span className="finance-panel-label">ZËRAT E PUBLIKUAR · {selectedYear}</span><h3>{direction === "OUT" ? "Ku janë përdorur paratë?" : "Të hyrat sipas kategorive"}</h3></div>
          <div className="finance-tabs" role="group" aria-label="Lloji i zërave">
            <button type="button" className={direction === "OUT" ? "active" : ""} aria-pressed={direction === "OUT"} onClick={() => {setDirection("OUT");setCategory(null);}}>Shpenzime</button>
            <button type="button" className={direction === "IN" ? "active" : ""} aria-pressed={direction === "IN"} onClick={() => {setDirection("IN");setCategory(null);}}>Të hyra</button>
          </div>
        </div>
        {subtotal > 0 && activeCategory ? (
          <div className="finance-v3-chart" key={`${selectedYear}-${direction}`} aria-live="polite">
            <div className="finance-v3-total"><small>{missingConversion || partialHistorical2022 ? "Totali i pjesshëm" : "Totali i zërave"}</small><strong>{approximate ? "≈ " : ""}{chf(subtotal)}</strong></div>
            <div className="finance-v3-stack" role="group" aria-label="Zgjidh kategorinë nga grafiku">
              {grouped.map((item,index)=><button type="button" key={item.name} aria-pressed={activeCategory.name === item.name} aria-label={item.name + ": " + chf(item.value)} title={item.name + ": " + chf(item.value)} onClick={()=>setCategory(item.name)} style={{flexGrow:item.value/subtotal,background:palette[index%palette.length]}}/>)}
            </div>
            <div className="finance-v3-selection"><div><small>Kategoria e zgjedhur</small><h4>{activeCategory.name}</h4><strong>{approximate ? "≈ " : ""}{chf(activeCategory.value)}</strong></div><b style={{color:palette[activeIndex%palette.length]}}>{(activeCategory.value/subtotal*100).toFixed(1)}%</b></div>
            <div className="finance-v3-category-grid" role="group" aria-label="Kategoritë financiare">
              {grouped.map((item,index)=><button key={item.name} type="button" className={item.name===activeCategory.name?"active":""} aria-pressed={item.name===activeCategory.name} onClick={()=>setCategory(item.name)} style={{"--category-color":palette[index%palette.length]} as React.CSSProperties}><span><i aria-hidden="true"/>{item.name}</span><strong>{approximate?"≈ ":""}{chf(item.value)}</strong><small>{(item.value/subtotal*100).toFixed(1)}%</small></button>)}
            </div>
            <details className="finance-v3-detail"><summary>Shiko zërat e kategorisë</summary>{filtered.filter(item=>item.category===activeCategory.name).map(item=><div key={item.id}><span>{item.title}</span><strong>{inCHF(item)===null?"Pa kurs të konfirmuar":(item.currency==="EUR"?"≈ ":"")+chf(inCHF(item)!)}</strong></div>)}</details>
          </div>
        ) : <div className="finance-no-data" role="status"><strong>Ende nuk ka zëra të paraqitshëm.</strong><p>Nuk ka regjistrime të publikuara për këtë zgjedhje ose mungon kursi i këmbimit.</p></div>}
        <p className="finance-v3-note">Anëtarësia paguhet në CHF, ndërsa shumica e shpenzimeve në Raincë kryhen në EUR. Për krahasim, paneli paraqet shumat në CHF.{approximate && <> Konvertimi është i përafërt, sipas kursit mesatar vjetor të <a href="https://data.ecb.europa.eu/data/datasets/EXR/EXR.A.CHF.EUR.SP00.A" target="_blank" rel="noopener noreferrer">BQE-së</a> për {selectedYear} (1 EUR = {eurRates[selectedYear].toFixed(4)} CHF), jo kursi i transaksionit.</>}{missingConversion && " Disa zëra nuk janë përfshirë në total, sepse kursi për vitin nuk është konfirmuar."}</p>
        {selectedYear===2024 && <p className="finance-v3-note">Shpenzimet janë bruto; sponsorizimi i zbritur në dokument është 1’056.40 CHF. Nuk është zbritur nga kategoritë.</p>}
        {sourceSelected && selectedSource && <details className="finance-v3-source"><summary>Burimi dhe metodologjia</summary><p>{selectedSource.sourceAttribution}. {selectedSource.figuresStatus}.</p>{selectedSource.notes.map((note,index)=><p key={index}>{note}</p>)}{[2014,2015,2019].includes(selectedYear)&&<div className="historical-finance-details">{selectedSource.highlights.map(item=><div key={item.label}><small>{item.label}</small><strong>{franc(item.amount)} {item.currency}</strong></div>)}</div>}</details>}
      </article>

      {!embedded && selectedSource && (
        <aside className="finance-2025-source" aria-labelledby="finance-source-heading">
          <div className="finance-source-head">
            <div>
              <span className="eyebrow">DOKUMENT FINANCIAR · {selectedYear}</span>
              <h3 id="finance-source-heading">{selectedSource.sourceTitle}</h3>
            </div>
            <span className="finance-report-year">{selectedYear}</span>
          </div>
          {<div className="finance-source-summary">{selectedSource.highlights.map((item, index) => <div key={index}><small>{item.label}</small><strong>{franc(item.amount)} {item.currency}</strong></div>)}</div>}
          <details className="finance-source-details"><summary>Burimi dhe shënimet e raportit</summary>
            {selectedSource.notes.map((note, index) => <p className="finance-source-small" key={index}>{note}</p>)}
          </details>
        </aside>
      )}

      {!embedded && (
      <section className="finance-reports-block" aria-label="Raportet e publikuara">
        <div className="finance-report-title">
          <div><span className="eyebrow">DOKUMENTET FINANCIARE</span><h3>{report ? report.title : "Raporti vjetor"}</h3></div>
          <span className="finance-report-year">{selectedYear}</span>
        </div>
        {report ? (
          <div className="finance-report-available">
            <p>{report.note || "Të hyrat dhe shpenzimet paraqiten sipas raportit të publikuar nga Shoqata."}</p>
            {report.pdfUrl ? <a href={report.pdfUrl} className="finance-report-action" target="_blank" rel="noopener noreferrer">Lexo raportin PDF ↗</a> : <span className="finance-report-wait">Raporti nuk ka PDF të bashkëngjitur.</span>}
          </div>
        ) : (
          <div className="finance-report-available">
            <p>{selectedSource ? "Burimi historik është paraqitur më lart; PDF i raportit nuk është bashkëngjitur." : "Nuk ka ende raport financiar vjetor të publikuar për " + selectedYear + "."}</p>
            <span className="finance-report-wait">{selectedSource ? "Shiko burimin dhe shënimet" : "Në pritje të raportit të miratuar"}</span>
          </div>
        )}
      </section>
      )}
      {!embedded && thisEntries.length > 0 && (
        <section className="finance-entries" aria-label="Regjistrimet financiare të publikuara">
          <h3>{sourceSelected ? "Zërat nga pasqyra e shpenzimeve" : "Regjistrimet e publikuara"} · {selectedYear}</h3>
          <div className="finance-table-wrap">
            <table>
              <thead><tr><th>Data</th><th>Përshkrimi</th><th>Kategoria</th><th>Lloji</th><th>Shuma</th></tr></thead>
              <tbody>{thisEntries.map(item => (
                <tr key={item.id}>
                  <td>{item.entryDate === String(selectedYear) ? "Viti " + item.entryDate : /^\d{4}-\d{2}$/.test(item.entryDate) ? item.entryDate.slice(5,7) + "." + item.entryDate.slice(0,4) : item.entryDate}</td>
                  <td><strong>{item.title}</strong>{item.documentUrl && <a href={item.documentUrl} target="_blank" rel="noopener noreferrer"> Dokument ↗</a>}</td>
                  <td>{item.category}</td>
                  <td>{item.direction === "IN" ? "Të hyra" : "Shpenzim"}</td>
                  <td className="finance-table-amount">{inCHF(item)===null?"Pa kurs të konfirmuar":(item.currency==="EUR"?"≈ ":"")+chf(inCHF(item)!)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      )}
      {!embedded && <HistoricalFinance />}
      {embedded && <div style={{marginTop:16, display:"flex", justifyContent:"flex-end"}}>
        <Link className="finance-report-action" href="/transparenca">Shiko të gjitha hollësitë financiare ↗</Link>
      </div>}
    </section>
  );
}
