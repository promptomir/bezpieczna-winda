import assert from "node:assert/strict";
import { test } from "node:test";
import { addMeeting, DAY_LIMIT, listMeetings, localDb } from "../lib/db.ts";

test("zapis, duplikat i limit dzienny", async () => {
  const db = await localDb();
  const at = (i: number) => `2026-12-01T10:${String(i).padStart(2, "0")}`;

  assert.equal(await addMeeting(db, at(0)), "saved");
  assert.equal(await addMeeting(db, at(0)), "duplicate");

  const rest = await Promise.all(Array.from({ length: 30 }, (_, i) => addMeeting(db, at(i + 1))));
  assert.equal(rest.filter((r) => r === "saved").length, DAY_LIMIT - 1);
  assert.equal(rest.filter((r) => r === "day-full").length, 30 - (DAY_LIMIT - 1));

  assert.equal(await addMeeting(db, "2026-11-30T23:59"), "saved");
  assert.equal(await addMeeting(db, "2026-12-02T00:00"), "saved");

  const all = await listMeetings(db);
  assert.equal(all.length, DAY_LIMIT + 2);
  assert.equal(all[0], "2026-11-30T23:59");
});
