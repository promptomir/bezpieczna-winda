import { neon } from "@neondatabase/serverless";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

export const DAY_LIMIT = 20;

type Row = Record<string, unknown>;
type Statement = { text: string; params?: unknown[] };
/** Wykonuje polecenia w jednej transakcji i zwraca wiersze ostatniego. */
export type Db = (statements: Statement[]) => Promise<Row[]>;

function neonDb(url: string): Db {
  const sql = neon(url);
  return async (statements) => {
    const results = await sql.transaction(
      statements.map((s) => sql.query(s.text, s.params ?? [])),
      { isolationLevel: "ReadCommitted" },
    );
    return results.at(-1) as Row[];
  };
}

/** Postgres wbudowany w aplikację, tylko do pracy lokalnej i testów. */
export async function localDb(dir?: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  if (dir) mkdirSync(dir, { recursive: true });
  const pg = await PGlite.create(dir);
  await pg.exec(readFileSync(join(process.cwd(), "db", "schema.sql"), "utf8"));
  return (statements) =>
    pg.transaction(async (tx) => {
      let rows: Row[] = [];
      for (const s of statements) rows = (await tx.query<Row>(s.text, s.params)).rows;
      return rows;
    });
}

const cache = globalThis as unknown as { windaDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  cache.windaDb ??= connect().catch((error) => {
    cache.windaDb = undefined;
    throw error;
  });
  return cache.windaDb;
}

async function connect(): Promise<Db> {
  const url = process.env.DATABASE_URL;
  if (url) return neonDb(url);
  if (process.env.NODE_ENV === "production") throw new Error("Brak zmiennej DATABASE_URL.");
  return localDb(join(process.cwd(), ".data", "pglite"));
}

export async function listMeetings(db: Db): Promise<string[]> {
  const rows = await db([
    { text: `SELECT to_char(met_at, 'YYYY-MM-DD"T"HH24:MI') AS t FROM meetings ORDER BY met_at` },
  ]);
  return rows.map((r) => r.t as string);
}

export async function addMeeting(db: Db, metAt: string): Promise<"saved" | "duplicate" | "day-full"> {
  // Blokada ustawia zapisy w kolejce, więc równoczesne żądania nie ominą limitu.
  const saved = await db([
    { text: "SELECT pg_advisory_xact_lock(3000)" },
    {
      text: `INSERT INTO meetings (met_at)
             SELECT $1::timestamp
             WHERE (SELECT count(*) FROM meetings
                    WHERE met_at >= $1::timestamp::date
                      AND met_at < $1::timestamp::date + 1) < ${DAY_LIMIT}
             ON CONFLICT DO NOTHING
             RETURNING met_at`,
      params: [metAt],
    },
  ]);
  if (saved.length > 0) return "saved";
  const same = await db([
    { text: "SELECT 1 AS x FROM meetings WHERE met_at = $1::timestamp", params: [metAt] },
  ]);
  return same.length > 0 ? "duplicate" : "day-full";
}
