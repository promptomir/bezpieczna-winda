'use client';

import { useMemo, useState, type FormEvent } from 'react';
import type { StanBazy } from '../lib/baza.ts';
import { przykladowyMiesiac } from '../lib/przyklad.ts';
import {
  licznikGodzin,
  listaMiesiecy,
  najbezpieczniejszaGodzina,
  najgorszaGodzina,
  raportMiesieczny,
} from '../lib/statystyki.ts';
import { Raport } from './Raport.tsx';
import { Wykres } from './Wykres.tsx';
import { Wyswietlacz } from './Wyswietlacz.tsx';

type Props = { stan: StanBazy; zapisane: string[]; biezacyMiesiac: string };
type Komunikat = { tekst: string; blad: boolean };

export function Panel({ stan, zapisane, biezacyMiesiac }: Props) {
  const [moje, setMoje] = useState(zapisane);
  const [pokaz, setPokaz] = useState(false);
  const [miesiac, setMiesiac] = useState(biezacyMiesiac);
  const [reczny, setReczny] = useState('');
  const [trwaZapis, setTrwaZapis] = useState(false);
  const [komunikat, setKomunikat] = useState<Komunikat | null>(null);

  const przyklad = useMemo(() => przykladowyMiesiac(biezacyMiesiac), [biezacyMiesiac]);
  const czasy = pokaz ? przyklad.czasy : moje;
  const wybranyMiesiac = pokaz ? przyklad.miesiac : miesiac;
  const godziny = useMemo(() => licznikGodzin(czasy), [czasy]);
  const raport = useMemo(() => raportMiesieczny(czasy, wybranyMiesiac), [czasy, wybranyMiesiac]);
  const najbezpieczniejsza = najbezpieczniejszaGodzina(godziny);
  const zapisWylaczony = pokaz || trwaZapis || stan !== 'ok';

  async function zapisz(czas?: string) {
    setTrwaZapis(true);
    setKomunikat(null);
    try {
      const odpowiedz = await fetch('/api/spotkania', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(czas === undefined ? {} : { czas }),
      });
      // Zapora Vercela może odpowiedzieć stroną HTML zamiast JSON.
      const tresc = await odpowiedz.json().catch(() => ({}));
      if (!odpowiedz.ok) {
        const domyslny =
          odpowiedz.status === 429
            ? 'Za dużo zapisów naraz. Odczekaj minutę.'
            : 'Nie udało się zapisać spotkania. Spróbuj ponownie.';
        setKomunikat({ tekst: tresc.komunikat ?? domyslny, blad: true });
        return;
      }
      const nowy = tresc.czas as string;
      setMoje((lista) => (lista.includes(nowy) ? lista : [...lista, nowy].sort()));
      setMiesiac(nowy.slice(0, 7));
      if (czas !== undefined) setReczny('');
      setKomunikat({ tekst: `Zapisano spotkanie: ${nowy.replace('T', ', ')}.`, blad: false });
    } catch {
      setKomunikat({ tekst: 'Brak połączenia. Nie wiadomo, czy spotkanie zapisano. Odśwież stronę.', blad: true });
    } finally {
      setTrwaZapis(false);
    }
  }

  function wyslijReczny(e: FormEvent) {
    e.preventDefault();
    void zapisz(reczny);
  }

  return (
    <main className="panel">
      {['lg', 'pg', 'ld', 'pd'].map((rog) => (
        <span key={rog} className={`sruba ${rog}`} aria-hidden="true" />
      ))}
      <h1>Bezpieczna winda</h1>

      <Wyswietlacz wynik={najbezpieczniejsza} pokaz={pokaz} />

      {stan !== 'ok' && !pokaz && (
        <p className="awaria" role="status">
          {stan === 'brak'
            ? 'Baza niepodłączona. Zapisywanie nie działa, ale możesz wczytać przykładowy miesiąc.'
            : 'Nie udało się odczytać bazy. Odśwież stronę za chwilę.'}
        </p>
      )}

      <section className="sterowanie" aria-label="Zapis spotkania">
        <p className="ostrzezenie">
          <span aria-hidden="true">⚠</span> Uwaga: zapisane godziny widzi każdy
        </p>
        <button type="button" className="glowny" disabled={zapisWylaczony} onClick={() => zapisz()}>
          Spotkałem sąsiada
        </button>
        <form className="reczny" onSubmit={wyslijReczny}>
          <label htmlFor="czas">Albo wpisz datę i godzinę (czas polski)</label>
          <div>
            <input
              id="czas"
              type="datetime-local"
              required
              value={reczny}
              disabled={zapisWylaczony}
              onChange={(e) => setReczny(e.target.value)}
            />
            <button type="submit" className="maly" disabled={zapisWylaczony}>Zapisz</button>
          </div>
        </form>
        <p className={komunikat?.blad ? 'komunikat blad' : 'komunikat'} role="status">
          {pokaz ? 'W trybie pokazowym nic nie jest zapisywane.' : komunikat?.tekst}
        </p>
      </section>

      <Wykres godziny={godziny} najbezpieczniejsza={najbezpieczniejsza} najgorsza={najgorszaGodzina(godziny)} />

      <Raport
        raport={raport}
        miesiac={wybranyMiesiac}
        miesiace={pokaz ? [przyklad.miesiac] : listaMiesiecy(moje, biezacyMiesiac)}
        onMiesiac={setMiesiac}
      />

      <button
        type="button"
        className="maly pokaz"
        disabled={trwaZapis}
        onClick={() => {
          setPokaz(!pokaz);
          setKomunikat(null);
        }}
      >
        {pokaz ? 'Wróć do moich danych' : 'Wczytaj przykładowy miesiąc'}
      </button>
    </main>
  );
}
