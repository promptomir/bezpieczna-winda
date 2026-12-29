"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { sampleMonth } from "../lib/sample.ts";
import { hourCounts, meetingsLabel, safestHour } from "../lib/stats.ts";
import { hourOf, nowWarsaw, oneYearBefore, shiftMonth } from "../lib/time.ts";
import HourChart from "./HourChart.tsx";
import MonthlyReport from "./MonthlyReport.tsx";
import SegmentDisplay from "./SegmentDisplay.tsx";

type Status = { kind: "ok" | "error"; text: string } | null;

export default function ElevatorPanel() {
  const [saved, setSaved] = useState<string[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [now, setNow] = useState<string | null>(null);
  const [month, setMonth] = useState<string | null>(null);
  const [manual, setManual] = useState("");
  const [demo, setDemo] = useState<{ month: string; meetings: string[] } | null>(null);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<Status>(null);

  const load = useCallback(async () => {
    setLoadError(false);
    try {
      const res = await fetch("/api/meetings");
      if (!res.ok) throw new Error();
      setSaved((await res.json()).meetings);
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    const start = nowWarsaw();
    setNow(start);
    setManual(start);
    setMonth(start.slice(0, 7));
    void load();
    const timer = setInterval(() => setNow(nowWarsaw()), 15_000);
    return () => clearInterval(timer);
  }, [load]);

  const meetings = demo?.meetings ?? saved;
  const counts = useMemo(() => hourCounts(meetings ?? []), [meetings]);
  const safest = now ? safestHour(counts, hourOf(now)) : null;

  async function save(metAt?: string) {
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch("/api/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(metAt === undefined ? {} : { metAt }),
      });
      // Limit na adres IP działa przed aplikacją, więc taka odpowiedź może nie być JSON-em.
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        const text = data?.error ?? (res.status === 429 ? "Za dużo zapisów. Odczekaj kilka minut." : "Nie udało się zapisać.");
        setStatus({ kind: "error", text });
        return;
      }
      const added: string = data.metAt;
      setSaved((list) => [...(list ?? []), added].sort());
      setMonth(added.slice(0, 7));
      setStatus({ kind: "ok", text: `Zapisano: ${added.slice(8, 10)}.${added.slice(5, 7)}.${added.slice(0, 4)}, ${added.slice(11)}` });
    } catch {
      setStatus({ kind: "error", text: "Brak połączenia. Spotkanie nie zostało zapisane." });
    } finally {
      setSaving(false);
    }
  }

  function toggleDemo() {
    setStatus(null);
    if (demo) return setDemo(null);
    const lastMonth = shiftMonth(nowWarsaw().slice(0, 7), -1);
    setDemo({ month: lastMonth, meetings: sampleMonth(lastMonth) });
  }

  const thisMonth = now?.slice(0, 7);
  const locked = demo !== null || saving || saved === null;

  let caption: string;
  if (meetings === null) caption = loadError ? "Brak połączenia z bazą" : "Winda jedzie…";
  else if (safest === null) caption = "Za mało danych. Zostań w domu";
  else caption = `${meetingsLabel(counts[safest])} o tej porze`;

  return (
    <main className="panel">
      <header>
        <h1>Bezpieczna winda</h1>
        <button type="button" className="pill" aria-pressed={demo !== null} onClick={toggleDemo}>
          {demo ? "Wróć do prawdziwych danych" : "Wczytaj przykładowy miesiąc"}
        </button>
      </header>

      <section className="screen display" aria-labelledby="display-title">
        <h2 id="display-title">Najbezpieczniejsza godzina wyjścia</h2>
        {demo && <p className="demo">DEMO</p>}
        {safest !== null && <SegmentDisplay hour={safest} />}
        <p className={safest === null ? "caption big" : "caption"} aria-live="polite">{caption}</p>
        {loadError && !demo && (
          <button type="button" className="pill" onClick={() => void load()}>Spróbuj ponownie</button>
        )}
      </section>

      <div className="columns">
        <section className="module controls" aria-label="Zapisz spotkanie">
          <p className="warning">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 23 21H1zM11 9v6h2V9zm0 7.5v2h2v-2z" fillRule="evenodd" /></svg>
            Uwaga: zapisane godziny widzi każdy
          </p>
          <button type="button" className="main-button" disabled={locked} onClick={() => void save()}>
            <span>Spotkałem sąsiada</span>
          </button>
          <p className={`status ${status?.kind ?? ""}`} role="status">
            {demo ? "To przykładowe dane. Zapis jest wyłączony." : saving ? "Zapisuję…" : status?.text}
          </p>
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              void save(manual);
            }}
          >
            <label htmlFor="manual">Albo wpisz datę i godzinę</label>
            <div className="manual">
              <input
                id="manual"
                type="datetime-local"
                required
                value={manual}
                min={now ? oneYearBefore(now) : undefined}
                max={now ?? undefined}
                disabled={demo !== null}
                onChange={(e) => setManual(e.target.value)}
              />
              <button type="submit" className="pill" disabled={locked}>Zapisz</button>
            </div>
          </form>
        </section>

        <div className="data">
          <HourChart counts={counts} safest={safest} />
          {month && thisMonth && meetings && (
            <MonthlyReport
              meetings={meetings}
              month={demo?.month ?? month}
              first={demo?.month ?? [meetings[0]?.slice(0, 7) ?? thisMonth, thisMonth].sort()[0]}
              last={demo?.month ?? thisMonth}
              onMonth={setMonth}
            />
          )}
        </div>
      </div>
    </main>
  );
}
