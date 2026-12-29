import assert from "node:assert/strict";
import { test } from "node:test";
import { hourCounts, meetingsLabel, monthReport, safestHour } from "../lib/stats.ts";
import { sampleMonth } from "../lib/sample.ts";

test("pusta baza nie wskazuje godziny ani raportu", () => {
  assert.equal(safestHour(hourCounts([]), 10), null);
  assert.equal(monthReport([], "2026-12"), null);
});

test("remis wygrywa godzina najbliższa od teraz, łącznie z bieżącą", () => {
  const counts = hourCounts(["2026-12-01T10:15"]);
  assert.equal(safestHour(counts, 9), 9);
  assert.equal(safestHour(counts, 10), 11);
});

test("szukanie przechodzi przez północ", () => {
  const counts = new Array(24).fill(1);
  counts[2] = 0;
  counts[20] = 0;
  assert.equal(safestHour(counts, 22), 2);
});

test("raport liczy tylko wybrany miesiąc", () => {
  const r = monthReport(
    ["2026-11-30T08:00", "2026-12-01T08:00", "2026-12-02T08:10", "2026-12-02T17:00"],
    "2026-12",
  );
  assert.equal(r?.total, 3);
  assert.deepEqual(r?.worstDay, { value: "2026-12-02", count: 2, ties: 0 });
  assert.deepEqual(r?.worstHour, { value: 8, count: 2, ties: 0 });
  assert.match(r!.advice, /za mało/);
});

test("zalecenie podaje najdłuższy spokojny przedział", () => {
  const r = monthReport([8, 8, 9, 12, 18, 20].map((h, i) => `2026-12-0${i + 1}T${String(h).padStart(2, "0")}:00`), "2026-12");
  assert.match(r!.advice.replaceAll("\u2060", ""), /8:00–8:59.*0:00–7:59/);
});

test("w przykładowym miesiącu tylko 3:00 jest bez spotkań", () => {
  for (let m = 1; m <= 12; m++) {
    const month = `2026-${String(m).padStart(2, "0")}`;
    const data = sampleMonth(month);
    const counts = hourCounts(data);
    assert.deepEqual(counts.flatMap((c, h) => (c === 0 ? [h] : [])), [3]);
    for (let now = 0; now < 24; now++) assert.equal(safestHour(counts, now), 3);
    assert.ok(data.every((d) => d.startsWith(month) && !Number.isNaN(Date.parse(d))));
    assert.match(monthReport(data, month)!.advice.replaceAll("\u2060", ""), /17:00–17:59.*3:00–3:59/);
  }
});

test("odmiana słowa spotkanie", () => {
  assert.deepEqual([0, 1, 2, 5, 12, 22, 112].map(meetingsLabel), [
    "0 spotkań", "1 spotkanie", "2 spotkania", "5 spotkań", "12 spotkań", "22 spotkania", "112 spotkań",
  ]);
});
