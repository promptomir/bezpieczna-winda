/** Czas zapisujemy jako tekst "RRRR-MM-DDTGG:MM" w czasie polskim. */
export const MAX_DNI_WSTECZ = 365;

const WZOR = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

export function terazWPolsce(chwila: Date = new Date()): string {
  const czesci = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Warsaw',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(chwila);
  const c = (typ: string) => czesci.find((x) => x.type === typ)!.value;
  return `${c('year')}-${c('month')}-${c('day')}T${c('hour')}:${c('minute')}`;
}

/** Zwraca komunikat błędu albo null, gdy data jest poprawna. */
export function bladDaty(wartosc: unknown, teraz: string): string | null {
  if (typeof wartosc !== 'string' || !WZOR.test(wartosc)) return 'Podaj pełną datę i godzinę.';
  const data = new Date(`${wartosc}:00Z`);
  // Porównanie po konwersji odrzuca daty nieistniejące, np. 31 lutego.
  if (Number.isNaN(data.getTime()) || data.toISOString().slice(0, 16) !== wartosc) {
    return 'Taka data nie istnieje.';
  }
  if (wartosc > teraz) return 'To spotkanie jeszcze się nie odbyło. Wybierz wcześniejszą godzinę.';
  const granica = new Date(`${teraz}:00Z`);
  granica.setUTCDate(granica.getUTCDate() - MAX_DNI_WSTECZ);
  if (wartosc < granica.toISOString().slice(0, 16)) {
    return `Można wpisać spotkania najwyżej sprzed ${MAX_DNI_WSTECZ} dni.`;
  }
  return null;
}
