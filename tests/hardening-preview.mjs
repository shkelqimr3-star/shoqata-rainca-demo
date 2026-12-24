import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";

const base = process.env.RAINCA_TEST_BASE_URL;
const fixtureAvailable = base && new URL(base).hostname !== "shoqata-rainca-demo.vercel.app";
const route = (path, options) => fetch(new URL(path, base), { redirect: "manual", ...options });

test("synthetic fixture only: roster, published files and public writes", { skip: !fixtureAvailable }, async () => {
  const home = await route("/");
  const homeHtml = (await home.text()).replace(/<!--.*?-->/g, "");
  assert.equal(home.status, 200);
  assert.match(homeHtml, /Shifrat e anëtarësisë përdorin të dhëna sintetike/);
  assert.match(homeHtml, /<strong>100 CHF<\/strong>/);
  assert.match(homeHtml, /<strong>[1-9]\d*<\/strong><span>Profile testuese në listë/);

  const membersResponse = await route("/antaret");
  const html = await membersResponse.text();
  const visibleHtml = html.replace(/<!--.*?-->/g, "");
  assert.equal(membersResponse.status, 200);
  assert.match(visibleHtml, /Profile testuese në listë/);
  assert.doesNotMatch(visibleHtml, /07\.12\.2026/);
  assert.ok(visibleHtml.includes("Prove Publike"), "Expected the authorized synthetic member");
  assert.ok(!/Arkivuar|Private|Prove Portal|Lagje E Brendshme/.test(visibleHtml), "Private roster fields must not appear in the response");
  assert.match(membersResponse.headers.get("cache-control"), /no-store/);

  for (const [path, status] of [
    ["/api/files/reports/qa-published", 200],
    ["/api/files/reports/qa-private", 404],
    ["/media-v2/10000000-0000-4000-8000-000000000001", 200],
    ["/media-v2/10000000-0000-4000-8000-000000000002", 404],
    ["/media-v2/10000000-0000-4000-8000-000000000003", 404]
  ]) {
    const response = await route(path);
    assert.equal(response.status, status, path);
    assert.match(response.headers.get("cache-control"), /no-store/);
    if (status === 200) assert.equal(response.headers.get("content-type"), "application/pdf");
  }

  const search = await route("/api/search?q=Dokument+Sintetik");
  const result = await search.json();
  assert.equal(search.status, 200);
  assert.match(search.headers.get("cache-control"), /no-store/);
  assert.ok(result.results.some(item => item.title === "Dokument Sintetik Publik"));
  assert.ok(result.results.every(item => item.title !== "Dokument Sintetik Privat"));

  const email = `qa-${randomUUID()}@example.test`;
  const form = new URLSearchParams({ fullName: "Prove Publike", email });
  const applications = await Promise.all([route("/api/apply", { method: "POST", body: form }), route("/api/apply", { method: "POST", body: form })]);
  for (const response of applications) {
    assert.equal(response.status, 303);
    assert.match(response.headers.get("location"), /saved=1/);
  }
  console.info("Synthetic duplicate email to verify in the database:", email);
  const crossOrigin = await route("/api/apply", { method: "POST",
    headers: { Origin: "https://example.test" }, body: form });
  assert.equal(crossOrigin.status, 403);
});
