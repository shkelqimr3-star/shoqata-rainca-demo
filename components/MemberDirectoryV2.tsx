"use client";

import { useMemo, useState } from "react";
import type { MemberRecord, PaymentYear } from "@/data/member-records";

import { membershipSummary, paymentAmount } from "@/lib/membership-years";

const PAGE_SIZE = 24;
type PaymentStatus = "all" | "paid" | "open" | "missing" | "zero";

export default function MemberDirectoryV2({ members, years, currentYear }: { members: MemberRecord[]; years: PaymentYear[]; currentYear: PaymentYear }) {
  const [query, setQuery] = useState("");
  const [year, setYear] = useState<PaymentYear | "all">(currentYear);
  const [status, setStatus] = useState<PaymentStatus>("all");
  const [neighborhood, setNeighborhood] = useState("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const neighborhoods = useMemo(
    () =>
      Array.from(
        new Set(
          members
            .map((member) => member.neighborhood)
            .filter((value): value is string => Boolean(value))
        )
      ).sort(),
    [members]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("sq");

    return members.filter((member) => {
      const searchable = `${member.firstName} ${member.lastName} ${member.neighborhood || ""}`.toLocaleLowerCase("sq");

      if (q && !searchable.includes(q)) return false;
      if (neighborhood !== "all" && member.neighborhood !== neighborhood) return false;

      if (year !== "all" && status !== "all") {
        const amount = paymentAmount(member, year);
        const paid = (amount ?? 0) > 0;
        if (status === "paid" && !paid) return false;
        if (status === "open" && paid) return false;
        if (status === "missing" && amount !== null) return false;
        if (status === "zero" && amount !== 0) return false;
      }

      return true;
    });
  }, [members, neighborhood, query, year, status]);

  const selectedSummary = year === "all" ? null : membershipSummary(members, year);
  return (
    <div className="member-directory">
      <div className="member-filters">
        <label className="member-search">
          <span>Kërko</span>
          <input
            type="search"
            value={query}
            onChange={(event) => { setQuery(event.target.value); setVisibleCount(PAGE_SIZE); }}
            placeholder="Emri, mbiemri ose lagjja…"
          />
        </label>

        <label>
          <span id="member-filter-year">Viti</span>
          <select
            aria-labelledby="member-filter-year"
            value={year}
            onChange={(event) => { setYear(event.target.value as PaymentYear | "all"); setVisibleCount(PAGE_SIZE); }}
          >
            <option value="all">Të gjitha</option>
            {[...years].reverse().map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        {neighborhoods.length > 0 && (
          <label>
            <span id="member-filter-neighborhood">Lagjja</span>
            <select
              aria-labelledby="member-filter-neighborhood"
              value={neighborhood}
              onChange={(event) => { setNeighborhood(event.target.value); setVisibleCount(PAGE_SIZE); }}
            >
              <option value="all">Të gjitha</option>
              {neighborhoods.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        )}

        <label>
          <span id="member-filter-status">Statusi</span>
          <select
            aria-labelledby="member-filter-status"
            value={status}
            onChange={(event) => { setStatus(event.target.value as PaymentStatus); setVisibleCount(PAGE_SIZE); }}
            disabled={year === "all"}
          >
            <option value="all">Të gjithë</option>
            <option value="paid">Me pagesë</option>
            <option value="open">Pa pagesë pozitive</option>
            <option value="missing">Pa regjistrim (—)</option>
            <option value="zero">Zero e regjistruar</option>
          </select>
        </label>
      </div>

      <div className="member-meta" aria-live="polite">
        <span>
          <strong>{filtered.length}</strong> rezultate
        </span>
        <span>
          {neighborhoods.length
            ? "Mund të filtrosh edhe sipas lagjes."
            : "Lagjet / mahallat shtohen pasi të verifikohen."}
        </span>
      </div>

      {selectedSummary && <div className="member-meta" aria-live="polite"><span><strong>{selectedSummary.year}:</strong> {selectedSummary.paid} me pagesë · {members.length - selectedSummary.recorded} pa regjistrim</span><span>{selectedSummary.amountCHF === null ? "Ende pa shuma të regjistruara" : new Intl.NumberFormat("de-CH").format(selectedSummary.amountCHF) + " CHF të regjistruara"}</span></div>}
      {filtered.length === 0 ? <p className="member-empty">Nuk u gjet asnjë anëtar me këta filtra.</p> : <div className="member-table-wrap">
        <table className="member-table" aria-label="Anëtarësia sipas viteve" role="table">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">Nr.</th>
              <th scope="col" role="columnheader">Anëtari</th>
              <th scope="col" role="columnheader">Lagjja</th>
              {years.map(paymentYear => <th key={paymentYear} scope="col" role="columnheader">{paymentYear}</th>)}
            </tr>
          </thead>
          <tbody role="rowgroup">
            {filtered.slice(0, visibleCount).map((member) => (
              <tr key={member.sourceIndex} role="row">
                <td role="cell" className="member-no">{member.sourceNo}</td>
                <td role="cell" className="member-name">
                  <strong>
                    {member.firstName} {member.lastName}
                  </strong>
                </td>
                <td role="cell" className="member-neighborhood" data-empty={!member.neighborhood}>
                  {member.neighborhood || "—"}
                </td>
                {years.map(
                  (paymentYear) => {
                    const amount = paymentAmount(member, paymentYear);
                    const isBlank = amount === null;
                    return (
                      <td key={paymentYear} role="cell" className="member-year" data-selected={year === paymentYear}>
                        <span className="member-year-label" aria-hidden="true">{paymentYear}</span>
                        <span
                          className={
                            (amount ?? 0) > 0
                              ? "payment-badge paid"
                              : "payment-badge open"
                          }
                          title={
                            isBlank
                              ? "Nuk ka shumë të regjistruar për këtë vit"
                              : `${amount} CHF sipas listës`
                          }
                        >
                          {amount === null ? "—" : amount}
                        </span>
                      </td>
                    );
                  }
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>}
      {filtered.length > visibleCount && (
        <div className="member-more">
          <span aria-live="polite">{visibleCount} nga {filtered.length} anëtarë</span>
          <button type="button" onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}>
            Shfaq edhe {Math.min(PAGE_SIZE, filtered.length - visibleCount)}
          </button>
        </div>
      )}
    </div>
  );
}
