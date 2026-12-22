import test from "node:test";
import assert from "node:assert/strict";
import { validateComparison } from "../lib/gallery-comparison-validation.ts";

const photo = (id, changes = {}) => ({
  id, projectId: "project-one", mediaType: "image", mediaUrl: `/projektet/${id}.jpeg`,
  takenDate: null, published: true, ...changes
});

test("requires two different approved original images from the same project", () => {
  assert.equal(validateComparison(photo("one"), photo("two")), null);
  assert.equal(validateComparison(photo("one"), photo("two", { mediaUrl: "/projektet/one.jpeg" })), "distinct");
  assert.equal(validateComparison(photo("one"), photo("two", { projectId: "project-two" })), "project");
  assert.equal(validateComparison(photo("one"), photo("two", { published: false })), "photos");
  assert.equal(validateComparison(photo("one"), photo("two", { mediaType: "video" })), "photos");
  assert.equal(validateComparison(photo("one"), photo("two", { mediaUrl: "//example.com/photo.jpeg" })), "photos");
  assert.equal(validateComparison(photo("one")), "photos");
});

test("requires chronological order when both dates are known", () => {
  const before = photo("one", { takenDate: "2026-03-01" });
  assert.equal(validateComparison(before, photo("two", { takenDate: "2026-02-28" })), "dates");
  assert.equal(validateComparison(before, photo("two", { takenDate: "2026-03-01" })), null);
  assert.equal(validateComparison(before, photo("two")), null);
});
