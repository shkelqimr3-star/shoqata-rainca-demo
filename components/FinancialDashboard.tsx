"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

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
export type PublicMembershipYear = { year: number; membersWithPayment: number; recordedCHF: number };
export type SourceSnapshot = {
  readonly year: number;
  readonly sourceTitle: string;
  readonly sourceAttribution: string;
  readonly figuresStatus: string;
  readonly annualIncomeCHF?: number;
  readonly annualExpensesCHF?: number;
  readonly endingBalanceCHF?: number;
  readonly endingDate?: string;
  readonly highlights: ReadonlyArray<{readonly label:string; readonly amount:number; readonly currency:string}>;
  readonly notes: readonly string[];
  readonly entries: ReadonlyArray<PublicFinancialEntry>;
};

const palette = ["#245c41", "#a73f45", "#85a894", "#d9aa6c", "#67849b", "#9d8dbe", "#c5a399", "#7d9488"];
const franc = (value: number) => new Intl.NumberFormat("de-CH", { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value);
const nfmt = (value: number) => new Intl.NumberFormat("de-CH", { maximumFractionDigits: 0 }).format(value);
const amount = (value: number | null) => value === null ? "—" : franc(value) + " CHF";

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
  const [selectedYear, setSelectedYear] = useState<number>(years.find(year => sources.some(source => source.year === year) || reports.some(report => report.year === year) || entries.some(entry => entry.year === year)) ?? years[0] ?? 2026);
  const [direction, setDirection] = useState<"OUT" | "IN">("OUT");
  const [currency, setCurrency] = useState("CHF");

  const report = reports.find(item => item.year === selectedYear) || null;
  const memberYear = membership.find(item => item.year === selectedYear) || null;
  const selectedSource = sources.find(item => item.year === selectedYear) || null;
  const databaseEntries = entries.filter(item => item.year === selectedYear);
  // A published admin-ledger supersedes the historic snapshot to prevent duplicate expenses.
  const sourceSelected = selectedSource !== null && databaseEntries.length === 0;
  const thisEntries: ReadonlyArray<PublicFinancialEntry> = sourceSelected && selectedSource ? selectedSource.entries : databaseEntries;
  const filtered = thisEntries.filter(item => item.direction === direction && item.currency === currency);
  const grouped = useMemo(() => {
    const totals = new Map<string, number>();
    for (const item of filtered) totals.set(item.category, (totals.get(item.category) || 0) + item.amount);
    return Array.from(totals, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [filtered]);
  const subtotal = grouped.reduce((sum, item) => sum + item.value, 0);
  let progress = 0;
  const slices = grouped.map((item, index) => {
    const before = progress;
    progress += subtotal > 0 ? item.value / subtotal * 100 : 0;
    return `${palette[index % palette.length]} ${before}% ${progress}%`;
  });
  const donutBg = grouped.length ? `conic-gradient(${slices.join(", ")})` : "conic-gradient(#e9efea 0 100%)";
  const memberPeak = Math.max(1, ...membership.map(item => item.recordedCHF));
  const [memberMetric, setMemberMetric] = useState<"CHF" | "members">("CHF");
  const memberCountPeak = Math.max(1, ...membership.map(item => item.membersWithPayment));
  const documentedIncome = report?.income ?? selectedSource?.annualIncomeCHF ?? null;
  const documentedExpenses = report?.expenses ?? selectedSource?.annualExpensesCHF ?? null;
  const balance = report?.income != null && report.expenses != null
    ? report.income - report.expenses
    : selectedSource?.endingBalanceCHF ?? null;
  const reportedClosingBalance = report?.income == null && report?.expenses == null && selectedSource?.endingBalanceCHF != null;

  return (
    <section className="finance-dashboard" aria-labelledby="finance-dashboard-title">
      <div className="finance-topline">
        <div>
          <span className="eyebrow">PANEL FINANCIAR INTERAKTIV</span>
          <h2 id="finance-dashboard-title">Transparencë me shifra të qarta.</h2>
          <p>Eksploro vitet, pagesat e anëtarësisë dhe raportet financiare që Shoqata ka publikuar.</p>
        </div>
      </div>
      <div className="finance-year-toolbar">
        <span className="finance-year-label">Zgjidh vitin</span>
        <div className="finance-year-buttons" role="group" aria-label="Viti i raportit">
          {years.map(year => <button key={year} type="button" className={selectedYear === year ? "active" : ""} aria-pressed={selectedYear === year} onClick={() => setSelectedYear(year)}>{year}</button>)}
        </div>
      </div>

      <div className="finance-summary finance-compact-summary" aria-live="polite">
        {selectedSource && !report ? selectedSource.highlights.map((item, index) => (
          <article className={"finance-stat" + (index === selectedSource.highlights.length - 1 ? " dark" : "")} key={item.label}>
            <small>{item.label}</small>
            <strong>{franc(item.amount)} <em>{item.currency}</em></strong>
            <span>Sipas dokumentit të vitit {selectedYear}</span>
          </article>
        )) : (
          <>
            <article className="finance-stat"><small>Të hyrat zyrtare</small><strong>{amount(documentedIncome)}</strong><span>Sipas raportit të publikuar</span></article>
            <article className="finance-stat"><small>Shpenzimet zyrtare</small><strong>{amount(documentedExpenses)}</strong><span>Sipas raportit të publikuar</span></article>
            <article className="finance-stat dark"><small>{reportedClosingBalance ? `Gjendja më ${selectedSource?.endingDate}` : "Diferenca hyrje – dalje"}</small><strong>{amount(balance)}</strong><span>{reportedClosingBalance ? "Sipas raportit historik" : "Nuk është gjendja bankare"}</span></article>
          </>
        )}
      </div>

      <div className="finance-panel-grid">
        <article className="finance-panel finance-members-panel">
          <div className="finance-panel-heading">
            <div><span className="finance-panel-label">LISTA E ANËTARËVE</span><h3>Pagesat e regjistruara</h3></div>
            <span className="finance-status-label">Burim: lista 07.12.2026 + Admin</span>
          </div>
          <div className="finance-members-stats">
            <div><small>Shuma e shënuar · {selectedYear}</small><strong>{memberYear ? franc(memberYear.recordedCHF) + " CHF" : "—"}</strong></div>
            <div><small>Anëtarë me pagesë</small><strong>{memberYear ? nfmt(memberYear.membersWithPayment) : "—"}</strong></div>
          </div>
          <div className="finance-compact-controls"><div className="finance-tabs" role="group" aria-label="Lloji i grafikut të anëtarësisë">
            <button type="button" className={memberMetric === "CHF" ? "active" : ""} aria-pressed={memberMetric === "CHF"} onClick={() => setMemberMetric("CHF")}>CHF</button>
            <button type="button" className={memberMetric === "members" ? "active" : ""} aria-pressed={memberMetric === "members"} onClick={() => setMemberMetric("members")}>Anëtarë</button>
          </div></div>
          <div className="finance-member-chart" role="group" aria-label="Vitet e anëtarësisë; kliko për të zgjedhur">
            {membership.map(item => (
              <button key={item.year} type="button" className={selectedYear === item.year ? "selected" : ""} onClick={() => setSelectedYear(item.year)} aria-pressed={selectedYear === item.year} aria-label={`${item.year}: ${memberMetric === "CHF" ? franc(item.recordedCHF) + " CHF të shënuara" : nfmt(item.membersWithPayment) + " anëtarë me pagesë"}`}>
                <span>{memberMetric === "CHF" ? new Intl.NumberFormat("de-CH", {notation:"compact",maximumFractionDigits:1}).format(item.recordedCHF) : nfmt(item.membersWithPayment)}</span>
                <span className="finance-member-bar-holder"><span className="finance-member-bar" style={{ height: Math.max(2, memberMetric === "CHF" ? (item.recordedCHF / memberPeak) * 100 : (item.membersWithPayment / memberCountPeak) * 100) + "%" }} /></span>
                <strong>{item.year}</strong>
              </button>
            ))}
          </div>
          <p className="finance-method-note">Këto janë pagesa të shënuara në listën e anëtarëve, <strong>jo të hyrat e konfirmuara në bankë</strong>. Shumat mbi ose nën 100 CHF ruhen siç janë regjistruar.</p>
          <Link className="finance-text-link" href="/antaret">Shiko regjistrin e anëtarëve ↗</Link>
        </article>

        <article className="finance-panel finance-categories-panel">
          <div className="finance-panel-heading"><div><span className="finance-panel-label">ZËRAT E PUBLIKUAR</span><h3>Sipas kategorive</h3></div></div>
          {sourceSelected && selectedSource && <p className="finance-source-caption">Burimi: {selectedSource.sourceAttribution}. {selectedSource.figuresStatus}</p>}
          <div className="finance-compact-controls"><div className="finance-tabs" role="group" aria-label="Lloji i zërave">
            <button type="button" className={direction === "OUT" ? "active" : ""} aria-pressed={direction === "OUT"} onClick={() => setDirection("OUT")}>Shpenzime</button>
            <button type="button" className={direction === "IN" ? "active" : ""} aria-pressed={direction === "IN"} onClick={() => setDirection("IN")}>Të hyra</button>
          </div>
          <div className="finance-currency" role="group" aria-label="Valuta">
            {["CHF", "EUR"].map(c => <button key={c} type="button" className={currency === c ? "active" : ""} aria-pressed={currency === c} onClick={() => setCurrency(c)}>{c}</button>)}
          </div>
          </div>
          {grouped.length && subtotal > 0 ? (
            <div className="finance-categories-body" aria-live="polite">
              <div className="finance-donut" style={{ background: donutBg }} aria-label={`Gjithsej ${franc(subtotal)} ${currency}`}>
                <div><small>Totali i zërave</small><strong>{franc(subtotal)}</strong><span>{currency}</span></div>
              </div>
              <div className="finance-legend">
                {grouped.map((item, index) =>
                  <div key={item.name} className="finance-legend-item">
                    <div className="finance-legend-top"><span><i style={{ background: palette[index % palette.length] }} aria-hidden="true" />{item.name}</span><strong>{franc(item.value)} {currency}</strong></div>
                    <div className="finance-legend-track"><span style={{ width: (subtotal > 0 ? (item.value / subtotal) * 100 : 0) + "%", background: palette[index % palette.length] }} /></div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="finance-no-data" role="status">
              <div className="finance-no-data-mark" aria-hidden="true">—</div>
              <strong>Ende nuk ka zëra të publikuar.</strong>
              <p>Për {selectedYear}, në kategorinë e zgjedhur dhe valutën {currency}, nuk janë publikuar regjistrime të verifikuara. Shifrat nuk plotësohen me supozime.</p>
            </div>
          )}
          <p className="finance-method-note">Zërat e detajuar shfaqen vetëm pasi administratori i shënon për publikim. CHF dhe EUR nuk bashkohen pa kurs këmbimi të miratuar.</p>
        </article>
      </div>

      {selectedSource && (
        <aside className="finance-2025-source" aria-labelledby="finance-source-heading">
          <div className="finance-source-head">
            <div>
              <span className="eyebrow">DOKUMENT FINANCIAR · {selectedYear}</span>
              <h3 id="finance-source-heading">{selectedSource.sourceTitle}</h3>
            </div>
            <span className="finance-report-year">{selectedYear}</span>
          </div>
          {report && <div className="finance-source-summary">{selectedSource.highlights.map((item, index) => <div key={index}><small>{item.label}</small><strong>{franc(item.amount)} {item.currency}</strong></div>)}</div>}
          <details className="finance-source-details"><summary>Burimi dhe shënimet e raportit</summary>
            {selectedSource.notes.map((note, index) => <p className="finance-source-small" key={index}>{note}</p>)}
          </details>
        </aside>
      )}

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
            <p>Nuk ka ende raport financiar vjetor të publikuar për {selectedYear}. Paneli aktivizohet automatikisht kur administratori publikon shifrat dhe dokumentin përkatës.</p>
            <span className="finance-report-wait">Në pritje të raportit të miratuar</span>
          </div>
        )}
      </section>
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
                  <td className="finance-table-amount">{franc(item.amount)} {item.currency}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      )}
      {embedded && <div style={{marginTop:16, display:"flex", justifyContent:"flex-end"}}>
        <Link className="finance-report-action" href="/transparenca">Shiko të gjitha hollësitë financiare ↗</Link>
      </div>}
    </section>
  );
}
