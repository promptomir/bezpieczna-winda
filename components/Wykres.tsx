'use client';

import { useState } from 'react';
import type { Wynik } from '../lib/statystyki.ts';
import { odmianaSpotkan } from '../lib/statystyki.ts';

type Props = {
  godziny: number[];
  najbezpieczniejsza: Wynik<number> | null;
  najgorsza: Wynik<number> | null;
};

export function Wykres({ godziny, najbezpieczniejsza, najgorsza }: Props) {
  const [wybrana, setWybrana] = useState<number | null>(null);
  const max = Math.max(1, ...godziny);

  return (
    <section className="tabliczka" aria-labelledby="naglowek-wykresu">
      <h2 id="naglowek-wykresu">Spotkania o każdej godzinie</h2>
      <p className="odczyt-wykresu" aria-live="polite">
        {wybrana === null
          ? 'Wybierz godzinę, aby zobaczyć liczbę spotkań.'
          : `${wybrana}:00–${wybrana}:59: ${odmianaSpotkan(godziny[wybrana])}`}
      </p>
      <div className="wykres">
        {godziny.map((liczba, g) => {
          const rola =
            g === najbezpieczniejsza?.wartosc ? 'bezpieczna' : g === najgorsza?.wartosc ? 'grozna' : '';
          const dopisek =
            rola === 'bezpieczna' ? ', najbezpieczniejsza' : rola === 'grozna' ? ', najgorsza' : '';
          return (
            <button
              key={g}
              type="button"
              className={`godzina ${rola}`}
              aria-label={`${g}:00, ${odmianaSpotkan(liczba)}${dopisek}`}
              aria-pressed={wybrana === g}
              onClick={() => setWybrana(g)}
              onFocus={() => setWybrana(g)}
              onPointerEnter={() => setWybrana(g)}
            >
              <span className="szyb">
                {rola && <span className="wartosc">{liczba}</span>}
                <span className="slupek" style={{ height: `${(liczba / max) * 82}%` }} />
              </span>
              <span className="pietro">{g}</span>
            </button>
          );
        })}
      </div>
      {najbezpieczniejsza && (
        <ul className="legenda">
          <li><span className="probka bezpieczna" />Najbezpieczniejsza: {najbezpieczniejsza.wartosc}:00</li>
          {najgorsza && (
            <li><span className="probka grozna" />Najgorsza: {najgorsza.wartosc}:00</li>
          )}
        </ul>
      )}
    </section>
  );
}
