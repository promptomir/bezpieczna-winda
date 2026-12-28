/** Liczba spotkań o każdej godzinie. Tylko 3:00 ma zero. */
const NA_GODZINE = [1, 1, 1, 0, 1, 2, 5, 9, 8, 4, 2, 2, 3, 2, 3, 6, 8, 11, 7, 5, 4, 3, 2, 1];
const PECHOWY_DZIEN = 13;

const dwa = (n: number) => String(n).padStart(2, '0');

/** Stałe dane pokazowe dla miesiąca poprzedzającego podany ("RRRR-MM"). */
export function przykladowyMiesiac(biezacy: string): { miesiac: string; czasy: string[] } {
  const [rok, mies] = biezacy.split('-').map(Number);
  const miesiac = mies === 1 ? `${rok - 1}-12` : `${rok}-${dwa(mies - 1)}`;
  const czasy: string[] = [];
  NA_GODZINE.forEach((ile, godzina) => {
    for (let k = 0; k < ile; k++) {
      const dzien = czasy.length % 8 === 0 ? PECHOWY_DZIEN : ((k * 11 + godzina * 5) % 28) + 1;
      const minuta = (k * 7 + godzina * 3) % 60;
      czasy.push(`${miesiac}-${dwa(dzien)}T${dwa(godzina)}:${dwa(minuta)}`);
    }
  });
  return { miesiac, czasy: czasy.sort() };
}
