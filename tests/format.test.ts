import assert from "node:assert/strict";
import { test } from "node:test";
import { dubaiDate, formatAed, localized } from "../src/lib/format.ts";

test("formats integer fils as AED in both locales", () => {
  assert.match(formatAed(19_500, "en"), /AED\s?195/);
  assert.match(formatAed(12_345, "en"), /123\.45/);
  assert.match(formatAed(19_500, "ar"), /د\.إ/);
});

test("uses the Dubai calendar day (UTC+4)", () => {
  assert.equal(dubaiDate("2026-03-01T21:30:00Z"), "2026-03-02");
});

test("picks the localized field with an English fallback", () => {
  const item = { titleEn: "Desert Safari", titleAr: "سفاري", meetingPointName: "Lahbab" };
  assert.equal(localized(item, "title", "ar"), "سفاري");
  assert.equal(localized(item, "meetingPointName", "en"), "Lahbab");
});
