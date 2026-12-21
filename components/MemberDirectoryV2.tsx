"use client";

import { useMemo, useState } from "react";
import type { MemberRecord, PaymentYear } from "@/data/member-records";

import { membershipSummary, paymentAmount } from "@/lib/membership-years";

export default function MemberDirectoryV2({ members, years, currentYear }: { members: MemberRecord[]; years: PaymentYear[]; currentYear: PaymentYear }) {
  const [query, setQuery] = useState("");
  const [year, setYear] = useState<PaymentYear | "all">(currentYear);
  const [status, setStatus] = useState<"all" | "paid" | "open" | "missing" | "zero">("all");
  const [neighborhood, setNeighborhood] = useState("all");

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
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Emri, mbiemri ose lagjja…"
          />
        </label>

        <label>
          <span>Viti</span>
          <select
            value={year}
            onChange={(event) => setYear(event.target.value as PaymentYear | "all")}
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
            <span>Lagjja</span>
            <select
              value={neighborhood}
              onChange={(event) => setNeighborhood(event.target.value)}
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
          <span>Statusi</span>
          <select
            value={status}
            onChange={(event) =>
              setStatus(event.target.value as "all" | "paid" | "open" | "missing" | "zero")
            }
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

      <div className="member-meta">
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
      <div className="member-table-wrap">
        <table className="member-table">
          <thead>
            <tr>
              <th>Nr.</th>
              <th>Anëtari</th>
              <th>Lagjja</th>
              {years.map(paymentYear => <th key={paymentYear}>{paymentYear}</th>)}
            </tr>
          </thead>
          <tbody>
            {filtered.map((member) => (
              <tr key={member.sourceIndex}>
                <td className="member-no">{member.sourceNo}</td>
                <td>
                  <strong>
                    {member.firstName} {member.lastName}
                  </strong>
                </td>
                <td className="member-neighborhood">
                  {member.neighborhood || "—"}
                </td>
                {years.map(
                  (paymentYear) => {
                    const amount = paymentAmount(member, paymentYear);
                    const isBlank = amount === null;
                    return (
                      <td key={paymentYear}>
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
      </div>
    </div>
  );
}
