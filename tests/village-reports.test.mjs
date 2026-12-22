import assert from "node:assert/strict";
import test from "node:test";
import { isReportId, isReportStatus, photoMediaType, readReportFields } from "../lib/village-report-fields.ts";

const nonce = "6a511db6-77c5-4ebe-9ddd-40ba1e66ab73";
function validForm() {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    category: "lighting", title: "Ndriçim në Raincë", location: "Afër shkollës",
    description: "Drita nuk ndizet në mbrëmje.", consent: "on", nonce
  })) form.set(key, value);
  return form;
}

test("accepts a report without contact and trims an optional contact", () => {
  const form = validForm();
  assert.equal(readReportFields(form)?.email, null);
  form.set("email", "  banori@example.test  ");
  assert.equal(readReportFields(form)?.email, "banori@example.test");
});

test("requires location, a supported category, consent, and a valid request ID", () => {
  for (const [field, value] of Object.entries({
    location: "", category: "unknown", consent: "", nonce: "invalid", website: "bot",
    description: "shkurt", email: "banori@example.test?subject=wrong"
  })) {
    const form = validForm();
    form.set(field, value);
    assert.equal(readReportFields(form), null, field);
  }
});

test("only recognizes the enabled raster photo formats", () => {
  assert.equal(photoMediaType(Uint8Array.from([0xff, 0xd8, 0xff])), "image/jpeg");
  assert.equal(photoMediaType(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), "image/png");
  assert.equal(photoMediaType(new TextEncoder().encode("RIFF0000WEBP")), "image/webp");
  assert.equal(photoMediaType(new TextEncoder().encode("<svg></svg>")), null);
  assert.equal(photoMediaType(Uint8Array.from([0xff, 0xd8])), null);
});

test("recognizes receipt IDs and only the five workflow statuses", () => {
  assert.equal(isReportId(nonce), true);
  assert.equal(isReportId("1"), false);
  for (const status of ["new", "reviewing", "working", "resolved", "closed"]) assert.equal(isReportStatus(status), true);
  assert.equal(isReportStatus("toString"), false);
});
