import { neon } from '@neondatabase/serverless';

export const MAX_NA_DZIEN = 20;

export type StanBazy = 'ok' | 'brak' | 'blad';
export type WynikZapisu = 'zapisano' | 'duplikat' | 'limit';

export function bazaPodlaczona(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function polaczenie() {
  return neon(process.env.DATABASE_URL!);
}

export async function pobierzSpotkania(): Promise<{ stan: StanBazy; czasy: string[] }> {
  if (!bazaPodlaczona()) return { stan: 'brak', czasy: [] };
  try {
    const wiersze = await polaczenie()`
      select to_char(spotkanie_o, 'YYYY-MM-DD"T"HH24:MI') as czas
      from spotkania order by spotkanie_o`;
    return { stan: 'ok', czasy: wiersze.map((w) => String(w.czas)) };
  } catch (blad) {
    console.error('Odczyt spotkań nie powiódł się:', blad);
    return { stan: 'blad', czasy: [] };
  }
}

export async function zapiszSpotkanie(czas: string): Promise<WynikZapisu> {
  const sql = polaczenie();
  const dzien = czas.slice(0, 10);
  // Blokada ustawia zapisy w kolejce, więc równoczesne żądania nie ominą limitu.
  // Osobne zapytania w READ COMMITTED: insert widzi wszystko, co zatwierdzono przed blokadą.
  const [, dodane, istniejace] = await sql.transaction(
    [
      sql`select pg_advisory_xact_lock(724001)`,
      sql`
        insert into spotkania (spotkanie_o)
        select ${czas}::timestamp
        where (
          select count(*) from spotkania
          where spotkanie_o >= ${dzien}::date and spotkanie_o < ${dzien}::date + 1
        ) < ${MAX_NA_DZIEN}::int
        on conflict do nothing
        returning 1 as ok`,
      sql`select 1 as ok from spotkania where spotkanie_o = ${czas}::timestamp`,
    ],
    { isolationLevel: 'ReadCommitted' },
  );
  if (dodane.length > 0) return 'zapisano';
  return istniejace.length > 0 ? 'duplikat' : 'limit';
}
