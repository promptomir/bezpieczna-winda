import assert from 'node:assert/strict';
import { test } from 'node:test';
import { przykladowyMiesiac } from '../lib/przyklad.ts';
import {
  licznikGodzin, listaMiesiecy, najbezpieczniejszaGodzina, najgorszaGodzina, odmianaSpotkan, raportMiesieczny,
} from '../lib/statystyki.ts';

test('pusta baza nie ma najbezpieczniejszej ani najgorszej godziny', () => {
  const g = licznikGodzin([]);
  assert.equal(najbezpieczniejszaGodzina(g), null);
  assert.equal(najgorszaGodzina(g), null);
});

test('remis wygrywa godzina ze spokojniejszymi sąsiadami, potem wcześniejsza', () => {
  const g = new Array(24).fill(5);
  g[8] = g[14] = g[20] = 0;
  g[13] = g[19] = 1;
  assert.deepEqual(najbezpieczniejszaGodzina(g), { wartosc: 14, liczba: 0, remis: 3 });
});

test('sąsiadem północy jest 23:00', () => {
  const g = new Array(24).fill(5);
  g[0] = g[12] = 0;
  g[23] = 1;
  assert.equal(najbezpieczniejszaGodzina(g)?.wartosc, 0);
});

test('równe godziny nie mają najgorszej', () => {
  assert.equal(najgorszaGodzina(new Array(24).fill(2)), null);
});

test('raport liczy tylko wybrany miesiąc', () => {
  const r = raportMiesieczny(
    ['2026-11-30T17:00', '2026-12-01T08:10', '2026-12-05T17:01', '2026-12-05T17:30'], '2026-12');
  assert.equal(r.liczba, 3);
  assert.deepEqual(r.najgorszyDzien, { wartosc: '2026-12-05', liczba: 2, remis: 1 });
  assert.deepEqual(r.najgorsza, { wartosc: 17, liczba: 2, remis: 1 });
});

test('pusty miesiąc daje pusty raport', () => {
  assert.deepEqual(raportMiesieczny(['2026-11-30T17:00'], '2026-12'), {
    liczba: 0, najgorszyDzien: null, najgorsza: null, najbezpieczniejsza: null,
  });
});

test('przykład: tylko 3:00 jest bez spotkań, dane są poprawne', () => {
  for (const [biezacy, oczekiwany] of [['2026-12', '2026-11'], ['2027-01', '2026-12'], ['2027-03', '2027-02']]) {
    const { miesiac, czasy } = przykladowyMiesiac(biezacy);
    assert.equal(miesiac, oczekiwany);
    const g = licznikGodzin(czasy);
    assert.deepEqual(g.flatMap((n, i) => (n === 0 ? [i] : [])), [3]);
    assert.equal(najbezpieczniejszaGodzina(g)?.wartosc, 3);
    assert.equal(new Set(czasy).size, czasy.length);
    for (const c of czasy) assert.equal(new Date(`${c}:00Z`).toISOString().slice(0, 16), c);
    const r = raportMiesieczny(czasy, miesiac);
    assert.equal(r.liczba, czasy.length);
    assert.equal(r.najgorszyDzien?.wartosc, `${miesiac}-13`);
    assert.equal(r.najgorszyDzien?.remis, 1);
    assert.equal(r.najgorsza?.wartosc, 17);
  }
});

test('lista miesięcy zawiera bieżący i jest od najnowszego', () => {
  assert.deepEqual(listaMiesiecy(['2026-10-01T01:00', '2026-10-02T01:00'], '2026-12'), ['2026-12', '2026-10']);
});

test('odmiana słowa spotkanie', () => {
  assert.deepEqual([0, 1, 2, 5, 12, 22, 112].map(odmianaSpotkan), [
    '0 spotkań', '1 spotkanie', '2 spotkania', '5 spotkań', '12 spotkań', '22 spotkania', '112 spotkań',
  ]);
});
