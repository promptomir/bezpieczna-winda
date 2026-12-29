// Spotkania na każdą godzinę doby. Tylko o 3:00 nie ma żadnego.
const PER_HOUR = [2, 1, 1, 0, 1, 2, 5, 11, 14, 9, 5, 4, 6, 5, 7, 10, 13, 16, 12, 9, 7, 5, 4, 3];

/** Przykładowe dane dla miesiąca "RRRR-MM". Zawsze takie same dla tego samego miesiąca. */
export function sampleMonth(month: string): string[] {
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  let seed = 2000;
  const random = (n: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return Math.floor((seed / 2147483648) * n);
  };
  const pad = (n: number) => String(n).padStart(2, "0");

  const result = new Set<string>();
  PER_HOUR.forEach((count, hour) => {
    const target = result.size + count;
    while (result.size < target) {
      result.add(`${month}-${pad(random(daysInMonth) + 1)}T${pad(hour)}:${pad(random(60))}`);
    }
  });
  return [...result].sort();
}
