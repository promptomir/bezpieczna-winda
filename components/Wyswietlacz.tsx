import type { Wynik } from '../lib/statystyki.ts';
import { odmianaSpotkan } from '../lib/statystyki.ts';

// Kolejność segmentów: góra, prawy górny, prawy dolny, dół, lewy dolny, lewy górny, środek.
const SEGMENTY = [
  'M12 4h36l-7 8H19z',
  'M52 8v38l-4 3-4-4V16z',
  'M52 92V54l-4-3-4 4v29z',
  'M12 96h36l-7-8H19z',
  'M8 92V54l4-3 4 4v29z',
  'M8 8v38l4 3 4-4V16z',
  'M18 46h24l5 4-5 4H18l-5-4z',
];
const ZNAKI: Record<string, string> = {
  '0': '1111110', '1': '0110000', '2': '1101101', '3': '1111001', '4': '0110011',
  '5': '1011011', '6': '1011111', '7': '1110000', '8': '1111111', '9': '1111011',
  '-': '0000001',
};

function Cyfry({ tekst }: { tekst: string }) {
  return (
    <svg className="cyfry" viewBox="0 0 270 100" role="img" aria-label={tekst}>
      {[...tekst].map((znak, i) =>
        znak === ':' ? (
          <g key={i} className="zapalony">
            <circle cx="135" cy="33" r="6" />
            <circle cx="135" cy="67" r="6" />
          </g>
        ) : (
          <g key={i} transform={`translate(${[0, 60, 0, 150, 210][i]} 0)`}>
            {SEGMENTY.map((d, s) => (
              <path key={s} d={d} className={ZNAKI[znak][s] === '1' ? 'zapalony' : 'zgaszony'} />
            ))}
          </g>
        ),
      )}
    </svg>
  );
}

export function Wyswietlacz({ wynik, pokaz }: { wynik: Wynik<number> | null; pokaz: boolean }) {
  const tekst = wynik ? `${String(wynik.wartosc).padStart(2, '0')}:00` : '--:--';
  return (
    <section className="wyswietlacz" aria-labelledby="naglowek-godziny">
      <div className="wyswietlacz-gora">
        <h2 id="naglowek-godziny">Najbezpieczniejsza godzina wyjścia</h2>
        {pokaz && <span className="lampka-pokazu">Tryb pokazowy</span>}
      </div>
      <div className="odczyt">
        <svg className={wynik ? 'strzalka jedzie' : 'strzalka'} viewBox="0 0 40 60" aria-hidden="true">
          <path d="M20 58 2 34h11V2h14v32h11z" />
        </svg>
        <Cyfry tekst={tekst} />
      </div>
      <p className="opis-odczytu">
        {!wynik && 'Za mało danych. Zostań w domu'}
        {wynik && (wynik.liczba === 0 ? 'Ani jednego spotkania' : odmianaSpotkan(wynik.liczba))}
        {wynik && wynik.remis > 1 && `. Godzin z takim wynikiem: ${wynik.remis}`}
      </p>
    </section>
  );
}
