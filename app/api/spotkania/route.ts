import { bazaPodlaczona, MAX_NA_DZIEN, zapiszSpotkanie } from '../../../lib/baza.ts';
import { bladDaty, terazWPolsce } from '../../../lib/walidacja.ts';

const odmowa = (komunikat: string, status: number) => Response.json({ komunikat }, { status });

/** Treść: {} zapisuje bieżącą minutę, { "czas": "RRRR-MM-DDTGG:MM" } podaną. */
export async function POST(zadanie: Request) {
  if (!zadanie.headers.get('content-type')?.startsWith('application/json')) {
    return odmowa('Nieprawidłowe żądanie.', 415);
  }

  let tresc: unknown;
  try {
    tresc = await zadanie.json();
  } catch {
    return odmowa('Nieprawidłowe żądanie.', 400);
  }
  if (typeof tresc !== 'object' || tresc === null || Array.isArray(tresc)) {
    return odmowa('Nieprawidłowe żądanie.', 400);
  }

  const teraz = terazWPolsce();
  const czas = 'czas' in tresc ? tresc.czas : teraz;
  const blad = bladDaty(czas, teraz);
  if (blad) return odmowa(blad, 400);
  if (!bazaPodlaczona()) return odmowa('Baza niepodłączona. Spotkania nie zapisano.', 503);

  try {
    const wynik = await zapiszSpotkanie(czas as string);
    if (wynik === 'duplikat') return odmowa('Spotkanie z tej minuty jest już zapisane.', 409);
    if (wynik === 'limit') {
      return odmowa(`Ten dzień ma już ${MAX_NA_DZIEN} spotkań. Więcej nie można zapisać.`, 429);
    }
    return Response.json({ czas }, { status: 201 });
  } catch (e) {
    console.error('Zapis spotkania nie powiódł się:', e);
    return odmowa('Baza nie odpowiada. Spotkania nie zapisano, spróbuj ponownie.', 503);
  }
}
