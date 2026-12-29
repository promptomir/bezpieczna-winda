"use client";

import { useState, type KeyboardEvent } from "react";
import { meetingsLabel } from "../lib/stats.ts";

function axisStep(max: number): number {
  for (let size = 1; ; size *= 10) {
    for (const s of [1, 2, 5]) if (max / (s * size) <= 4) return s * size;
  }
}

export default function HourChart({ counts, safest }: { counts: number[]; safest: number | null }) {
  const [active, setActive] = useState<number | null>(null);
  const step = axisStep(Math.max(...counts, 1));
  const top = Math.max(step, Math.ceil(Math.max(...counts) / step) * step);
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  const empty = safest === null;

  function onKeyDown(e: KeyboardEvent) {
    const from = active ?? 0;
    const next = { ArrowRight: from + 1, ArrowLeft: from - 1, Home: 0, End: 23 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive((next + 24) % 24);
  }

  return (
    <section className="module" aria-labelledby="chart-title">
      <h2 id="chart-title">Spotkania według godziny</h2>
      <div className="screen chart">
        <p className="readout" aria-live="polite">
          {active !== null ? (
            <>
              <strong>{meetingsLabel(counts[active])}</strong> {active}:00–{active}:59
            </>
          ) : empty ? (
            "Wykres czeka na pierwsze spotkanie"
          ) : (
            <>
              <span className="safe-key" aria-hidden="true">▼</span> najbezpieczniejsza godzina: {safest}:00
            </>
          )}
        </p>
        <div
          className="plot"
          tabIndex={0}
          role="group"
          aria-label="Wykres słupkowy, 24 godziny. Strzałki w lewo i w prawo odczytują kolejne godziny."
          onKeyDown={onKeyDown}
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && setActive((a) => a ?? safest ?? 0)}
          onBlur={() => setActive(null)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setActive(null)}
        >
          {ticks.map((t) => (
            <div key={t} className="grid-line" style={{ bottom: `${(t / top) * 100}%` }}>
              <span>{t}</span>
            </div>
          ))}
          {counts.map((count, hour) => (
            <div
              key={hour}
              className={`column${hour === safest ? " safest" : ""}${hour === active ? " active" : ""}`}
              onPointerEnter={() => setActive(hour)}
              onPointerDown={() => setActive(hour)}
            >
              {hour === safest && <span className="marker" aria-hidden="true">▼</span>}
              <div className="bar" style={{ height: `${(count / top) * 100}%` }} />
              <span className={`hour${hour % 3 === 0 ? "" : " minor"}`}>{hour}</span>
            </div>
          ))}
        </div>
      </div>
      <details>
        <summary>Pokaż liczby w tabeli</summary>
        <table>
          <thead>
            <tr><th scope="col">Godzina</th><th scope="col">Liczba spotkań</th></tr>
          </thead>
          <tbody>
            {counts.map((count, hour) => (
              <tr key={hour}><th scope="row">{hour}:00–{hour}:59</th><td>{count}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
