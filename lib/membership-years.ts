import type { MemberRecord, PaymentYear } from "@/data/member-records";

// The PDF snapshot begins in 2023. Never rewrite a historical source cell.
// Admin can register next year's advance payments; public users see the next
// year from December (or earlier if a verified next-year entry already exists).
export function associationYear(now = new Date()): number {
  return Number(new Intl.DateTimeFormat("en", { timeZone: "Europe/Zurich", year: "numeric" }).format(now));
}
export function isPaymentYear(value: string): value is PaymentYear {
  return /^\d{4}$/.test(value) && Number(value) >= 2023;
}
export function paymentCalendar(now = new Date(), recordedYears: PaymentYear[] = []) {
  const currentYear = associationYear(now);
  const current = String(currentYear) as PaymentYear;
  const next = String(currentYear + 1) as PaymentYear;
  const month = Number(new Intl.DateTimeFormat("en", { timeZone: "Europe/Zurich", month: "numeric" }).format(now));
  const adminYears = Array.from({ length: Math.max(0, currentYear - 2023 + 2) }, (_, index) => String(2023 + index) as PaymentYear);
  const publicYears = month === 12 || recordedYears.includes(next) ? adminYears : adminYears.filter(year => year !== next);
  return { currentYear, current, next, adminYears, publicYears };
}
export function paymentAmount(member: Pick<MemberRecord, "payments" | "blankYears">, year: PaymentYear): number | null {
  if (member.blankYears?.includes(year) || !Object.prototype.hasOwnProperty.call(member.payments, year)) return null;
  const amount = member.payments[year];
  return typeof amount === "number" && Number.isFinite(amount) ? amount : null;
}
export function membershipSummary(members: Pick<MemberRecord, "payments" | "blankYears">[], year: PaymentYear) {
  let recorded = 0, paid = 0, total = 0;
  for (const member of members) {
    const amount = paymentAmount(member, year);
    if (amount === null) continue;
    recorded++;
    if (amount > 0) paid++;
    total += amount;
  }
  return { year: Number(year), paid, recorded, amountCHF: recorded ? total : null };
}
