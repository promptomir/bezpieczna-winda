import { hourOf } from "./time.ts";

export function hourCounts(meetings: string[]): number[] {
  const counts = new Array<number>(24).fill(0);
  for (const m of meetings) counts[hourOf(m)]++;
  return counts;
}

/** Godzina z najmniejszą liczbą spotkań. Przy remisie najbliższa od teraz. */
export function safestHour(counts: number[], nowHour: number): number | null {
  if (counts.every((c) => c === 0)) return null;
  const min = Math.min(...counts);
  for (let i = 0; i < 24; i++) {
    const hour = (nowHour + i) % 24;
    if (counts[hour] === min) return hour;
  }
  return null;
}

export type Worst<T> = { value: T; count: number; ties: number };
export type MonthReport = {
  total: number;
  worstDay: Worst<string>;
  worstHour: Worst<number>;
  advice: string;
};

const range = (from: number, to: number) => `${from}:00\u2060–\u2060${to}:59`;

function longestRun(hours: number[]): [number, number] {
  let best: [number, number] = [hours[0], hours[0]];
  let start = hours[0];
  hours.forEach((h, i) => {
    if (i > 0 && h !== hours[i - 1] + 1) start = h;
    if (h - start > best[1] - best[0]) best = [start, h];
  });
  return best;
}

export function monthReport(meetings: string[], month: string): MonthReport | null {
  const inMonth = meetings.filter((m) => m.startsWith(month));
  if (inMonth.length === 0) return null;

  const days = new Map<string, number>();
  for (const m of inMonth) days.set(m.slice(0, 10), (days.get(m.slice(0, 10)) ?? 0) + 1);
  const dayMax = Math.max(...days.values());
  const topDays = [...days].filter(([, c]) => c === dayMax).map(([d]) => d).sort();

  const counts = hourCounts(inMonth);
  const hourMax = Math.max(...counts);
  const topHours = counts.flatMap((c, h) => (c === hourMax ? [h] : []));
  const min = Math.min(...counts);
  const calm = counts.flatMap((c, h) => (c === min ? [h] : []));

  let advice: string;
  if (inMonth.length < 5) {
    advice = `To za mało spotkań na pewne wnioski. Na razie omijaj ${range(topHours[0], topHours[0])}.`;
  } else if (calm.length === 24) {
    advice = "Sąsiad pojawia się o każdej porze tak samo często. Idź schodami.";
  } else {
    const [from, to] = longestRun(calm);
    advice = `Omijaj windę w godzinach ${range(topHours[0], topHours[0])}. Najspokojniej było w godzinach ${range(from, to)}.`;
  }

  return {
    total: inMonth.length,
    worstDay: { value: topDays[0], count: dayMax, ties: topDays.length - 1 },
    worstHour: { value: topHours[0], count: hourMax, ties: topHours.length - 1 },
    advice,
  };
}

export function meetingsLabel(n: number): string {
  const tens = n % 100;
  const ones = n % 10;
  if (n === 1) return "1 spotkanie";
  if (ones >= 2 && ones <= 4 && (tens < 12 || tens > 14)) return `${n} spotkania`;
  return `${n} spotkań`;
}
