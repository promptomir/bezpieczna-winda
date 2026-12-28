'use client';

import type { Raport as DaneRaportu } from '../lib/statystyki.ts';
import { odmianaSpotkan } from '../lib/statystyki.ts';

const nazwaMiesiaca = (m: string) =>
  new Intl.DateTimeFormat('pl-PL', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${m}-01T00:00:00Z`),
  );
const nazwaDnia = (d: string) =>
  new Intl.DateTimeFormat('pl-PL', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    new Date(`${d}T00:00:00Z`),
  );

function zalecenie({ najbezpieczniejsza, najgorsza }: DaneRaportu): string {
  if (!najbezpieczniejsza || !najgorsza) return 'Każda godzina jest tak samo ryzykowna. Wybierz schody.';
  return `Wychodź o ${najbezpieczniejsza.wartosc}:00. Unikaj ${najgorsza.wartosc}:00.`;
}

type Props = {
  raport: DaneRaportu;
  miesiac: string;
  miesiace: string[];
  onMiesiac: (m: string) => void;
};

export function Raport({ raport, miesiac, miesiace, onMiesiac }: Props) {
  return (
    <section className="tabliczka" aria-labelledby="naglowek-raportu">
      <div className="raport-gora">
        <h2 id="naglowek-raportu">Raport miesięczny</h2>
        <select aria-label="Miesiąc raportu" value={miesiac} onChange={(e) => onMiesiac(e.target.value)}>
          {miesiace.map((m) => (
            <option key={m} value={m}>{nazwaMiesiaca(m)}</option>
          ))}
        </select>
      </div>
      {raport.liczba === 0 ? (
        <p>W tym miesiącu nie zapisano żadnego spotkania.</p>
      ) : (
        <>
          <dl className="raport">
            <div>
              <dt>Liczba spotkań</dt>
              <dd>{raport.liczba}</dd>
            </div>
            <div>
              <dt>Najgorszy dzień</dt>
              <dd>
                {nazwaDnia(raport.najgorszyDzien!.wartosc)}
                <small>{odmianaSpotkan(raport.najgorszyDzien!.liczba)}{raport.najgorszyDzien!.remis > 1 && `. Dni z takim wynikiem: ${raport.najgorszyDzien!.remis}`}</small>
              </dd>
            </div>
            <div>
              <dt>Najgorsza godzina</dt>
              <dd>
                {raport.najgorsza ? `${raport.najgorsza.wartosc}:00` : 'Wszystkie równe'}
                {raport.najgorsza && (
                  <small>{odmianaSpotkan(raport.najgorsza.liczba)}{raport.najgorsza.remis > 1 && `. Godzin z takim wynikiem: ${raport.najgorsza.remis}`}</small>
                )}
              </dd>
            </div>
          </dl>
          <p className="zalecenie"><strong>Zalecenie:</strong> {zalecenie(raport)}</p>
        </>
      )}
    </section>
  );
}
