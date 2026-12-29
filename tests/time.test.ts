import assert from "node:assert/strict";
import { test } from "node:test";
import { checkMetAt, nowWarsaw, oneYearBefore, shiftMonth } from "../lib/time.ts";

const now = "2026-12-28T14:30";

test("czas polski zimą, latem i o północy", () => {
  assert.equal(nowWarsaw(new Date("2026-01-15T12:00:00Z")), "2026-01-15T13:00");
  assert.equal(nowWarsaw(new Date("2026-07-15T12:00:00Z")), "2026-07-15T14:00");
  assert.equal(nowWarsaw(new Date("2026-12-31T23:05:00Z")), "2027-01-01T00:05");
});

test("walidacja dat", () => {
  assert.equal(checkMetAt(now, now), null);
  assert.equal(checkMetAt("2025-12-28T00:00", now), null);
  assert.match(checkMetAt("2026-12-28T14:31", now)!, /przyszłości/);
  assert.match(checkMetAt("2025-12-27T23:59", now)!, /sprzed roku/);
  for (const bad of ["2026-02-30T10:00", "2026-01-01T24:00", "2026-13-01T10:00", "x", "", null, 5]) {
    assert.match(checkMetAt(bad, now)!, /poprawną/);
  }
});

test("29 lutego i zmiana miesiąca", () => {
  assert.equal(oneYearBefore("2028-02-29T10:00"), "2027-02-28T00:00");
  assert.equal(shiftMonth("2026-01", -1), "2025-12");
  assert.equal(shiftMonth("2026-12", 1), "2027-01");
});
