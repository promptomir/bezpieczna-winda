// Wszystkie daty to napisy "RRRR-MM-DDTGG:MM" w czasie polskim.
// Porównuje się je alfabetycznie, bez przeliczania stref.

const warsaw = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Warsaw",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function nowWarsaw(date = new Date()): string {
  const p = Object.fromEntries(warsaw.formatToParts(date).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

export function hourOf(metAt: string): number {
  return Number(metAt.slice(11, 13));
}

export function shiftMonth(month: string, by: number): string {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
}

export function oneYearBefore(now: string): string {
  const date = `${Number(now.slice(0, 4)) - 1}${now.slice(4, 10)}`;
  return `${date.endsWith("02-29") ? date.replace("02-29", "02-28") : date}T00:00`;
}

/** Zwraca komunikat błędu albo null, gdy data jest poprawna. */
export function checkMetAt(value: unknown, now: string): string | null {
  const bad = "Podaj poprawną datę i godzinę.";
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return bad;
  const parsed = new Date(`${value}:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 16) !== value) return bad;
  if (value > now) return "Ta data jest w przyszłości.";
  if (value < oneYearBefore(now)) return "Można wpisać spotkania najwyżej sprzed roku.";
  return null;
}
