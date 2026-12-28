import assert from 'node:assert/strict';
import { test } from 'node:test';
import { POST } from '../app/api/spotkania/route.ts';
import { pobierzSpotkania } from '../lib/baza.ts';

delete process.env.DATABASE_URL;

const wyslij = (body: string, typ = 'application/json') =>
  POST(new Request('http://localhost/api/spotkania', { method: 'POST', body, headers: { 'content-type': typ } }));

test('odrzuca błędne żądania', async () => {
  assert.equal((await wyslij('{}', 'text/plain')).status, 415);
  for (const zle of ['', 'null', '[]', '{"czas":null}', '{"czas":"2999-01-01T10:00"}']) {
    assert.equal((await wyslij(zle)).status, 400, zle);
  }
});

test('bez bazy zapis zwraca 503, a odczyt stan "brak"', async () => {
  assert.equal((await wyslij('{}')).status, 503);
  assert.deepEqual(await pobierzSpotkania(), { stan: 'brak', czasy: [] });
});
