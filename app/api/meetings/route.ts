import { addMeeting, DAY_LIMIT, getDb, listMeetings } from "../../../lib/db.ts";
import { checkMetAt, nowWarsaw } from "../../../lib/time.ts";

export const dynamic = "force-dynamic";

const fail = (status: number, error: string) => Response.json({ error }, { status });

function dbDown(error: unknown) {
  console.error(error);
  return fail(503, "Baza danych nie odpowiada. Spróbuj za chwilę.");
}

export async function GET() {
  try {
    const meetings = await listMeetings(await getDb());
    return Response.json({ meetings }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=5" } });
  } catch (error) {
    return dbDown(error);
  }
}

/** Puste {} zapisuje bieżącą chwilę, { metAt } zapisuje datę wpisaną ręcznie. */
export async function POST(request: Request) {
  // Wymóg JSON-a blokuje zapisy wysyłane z formularzy na obcych stronach.
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return fail(415, "Nieobsługiwany format danych.");
  }
  let body: { metAt?: unknown } | null;
  try {
    body = await request.json();
  } catch {
    return fail(400, "Niepoprawne dane.");
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return fail(400, "Niepoprawne dane.");
  }

  const now = nowWarsaw();
  const metAt = "metAt" in body ? body.metAt : now;
  const problem = checkMetAt(metAt, now);
  if (problem) return fail(400, problem);

  try {
    const result = await addMeeting(await getDb(), metAt as string);
    if (result === "duplicate") return fail(409, "Spotkanie z tej minuty jest już zapisane.");
    if (result === "day-full") return fail(429, `Ten dzień ma już ${DAY_LIMIT} spotkań. Więcej się nie zmieści.`);
    return Response.json({ metAt }, { status: 201 });
  } catch (error) {
    return dbDown(error);
  }
}
