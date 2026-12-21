import test from "node:test";
import assert from "node:assert/strict";
import { associationYear, isPaymentYear, paymentCalendar, paymentAmount, membershipSummary } from "../lib/membership-years.ts";

test("December opens advance payments and January automatically changes the active year in Zurich", () => {
  const december = paymentCalendar(new Date("2026-12-21T12:00:00Z"));
  assert.equal(december.current, "2026");
  assert.deepEqual(december.publicYears, ["2023","2024","2025","2026","2027"]);
  assert.equal(december.adminYears.at(-1), "2027");
  const january = paymentCalendar(new Date("2026-12-31T23:00:00Z"));
  assert.equal(january.current, "2027");
  assert.equal(january.adminYears.at(-1), "2028");
  assert.equal(january.publicYears.at(-1), "2027");
  assert.equal(associationYear(new Date("2027-12-31T23:00:00Z")), 2028);
});
test("advance payments are available to Admin and only shown early in public with a recorded entry", () => {
  const may = new Date("2027-05-01T10:00:00Z");
  assert.equal(paymentCalendar(may).adminYears.at(-1), "2028");
  assert.equal(paymentCalendar(may).publicYears.at(-1), "2027");
  assert.equal(paymentCalendar(may, ["2028"]).publicYears.at(-1), "2028");
  assert.equal(isPaymentYear("2027"), true);
  assert.equal(isPaymentYear("2022"), false);
  assert.equal(isPaymentYear("2027x"), false);
});
test("explicit zero, no entry, source blank and future payments remain distinct", () => {
  const memberA = { payments: {"2023": 0,"2026": 100}, blankYears: ["2023"] };
  const memberB = { payments: {"2026": 0,"2027": 0} };
  const memberC = { payments: {"2027": 100} };
  assert.equal(paymentAmount(memberA,"2023"), null);
  assert.equal(paymentAmount(memberA,"2027"), null);
  assert.equal(paymentAmount(memberB,"2026"), 0);
  assert.deepEqual(membershipSummary([memberA,memberB,memberC],"2027"), {year:2027,paid:1,recorded:2,amountCHF:100});
  assert.deepEqual(membershipSummary([memberA,memberB,memberC],"2028"), {year:2028,paid:0,recorded:0,amountCHF:null});
  assert.deepEqual(membershipSummary([memberA,memberB,memberC],"2026"), {year:2026,paid:1,recorded:2,amountCHF:100});
});
