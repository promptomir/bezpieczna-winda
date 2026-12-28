/** Obliczenia na liście czasów "RRRR-MM-DDTGG:MM". Wspólne dla bazy i trybu pokazowego. */

export type Wynik<T> = { wartosc: T; liczba: number; remis: number };

export type Raport = {
  liczba: number;
  najgorszyDzien: Wynik<string> | null;
  najgorsza: Wynik<number> | null;
  najbezpieczniejsza: Wynik<number> | null;
};

export function licznikGodzin(czasy: string[]): number[] {
  const godziny = new Array<number>(24).fill(0);
  for (const czas of czasy) godziny[Number(czas.slice(11, 13))]++;
  return godziny;
}

/** Remis: najspokojniejsze sąsiednie godziny, potem godzina wcześniejsza. */
export function najbezpieczniejszaGodzina(godziny: number[]): Wynik<number> | null {
  if (godziny.every((n) => n === 0)) return null;
  const min = Math.min(...godziny);
  const obok = (g: number) => godziny[(g + 23) % 24] + godziny[(g + 1) % 24];
  const kandydaci = godziny.flatMap((n, g) => (n === min ? [g] : []));
  const wartosc = kandydaci.reduce((a, b) => (obok(b) < obok(a) ? b : a));
  return { wartosc, liczba: min, remis: kandydaci.length };
}

/** Null także wtedy, gdy wszystkie godziny są równe, bo żadna nie jest najgorsza. */
export function najgorszaGodzina(godziny: number[]): Wynik<number> | null {
  const max = Math.max(...godziny);
  if (max === Math.min(...godziny)) return null;
  return {
    wartosc: godziny.indexOf(max),
    liczba: max,
    remis: godziny.filter((n) => n === max).length,
  };
}

export function raportMiesieczny(czasy: string[], miesiac: string): Raport {
  const zMiesiaca = czasy.filter((c) => c.startsWith(miesiac));
  const dni = new Map<string, number>();
  for (const c of zMiesiaca) dni.set(c.slice(0, 10), (dni.get(c.slice(0, 10)) ?? 0) + 1);

  let najgorszyDzien: Wynik<string> | null = null;
  for (const [wartosc, liczba] of [...dni].sort(([a], [b]) => a.localeCompare(b))) {
    if (!najgorszyDzien || liczba > najgorszyDzien.liczba) {
      najgorszyDzien = { wartosc, liczba, remis: 1 };
    } else if (liczba === najgorszyDzien.liczba) {
      najgorszyDzien.remis++;
    }
  }

  const godziny = licznikGodzin(zMiesiaca);
  return {
    liczba: zMiesiaca.length,
    najgorszyDzien,
    najgorsza: najgorszaGodzina(godziny),
    najbezpieczniejsza: najbezpieczniejszaGodzina(godziny),
  };
}

export function listaMiesiecy(czasy: string[], biezacy: string): string[] {
  return [...new Set([biezacy, ...czasy.map((c) => c.slice(0, 7))])].sort().reverse();
}

export function odmianaSpotkan(n: number): string {
  if (n === 1) return '1 spotkanie';
  const jednosci = n % 10;
  const setki = n % 100;
  const malo = jednosci >= 2 && jednosci <= 4 && !(setki >= 12 && setki <= 14);
  return `${n} ${malo ? 'spotkania' : 'spotkań'}`;
}
