import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bladDaty, terazWPolsce } from '../lib/walidacja.ts';

const TERAZ = '2026-12-28T22:49';

test('czas polski latem, zimą i o północy', () => {
  assert.equal(terazWPolsce(new Date('2026-07-01T10:05:59Z')), '2026-07-01T12:05');
  assert.equal(terazWPolsce(new Date('2026-12-31T23:00:00Z')), '2027-01-01T00:00');
});

test('przyjmuje teraz i granicę 365 dni', () => {
  assert.equal(bladDaty(TERAZ, TERAZ), null);
  assert.equal(bladDaty('2025-12-28T22:49', TERAZ), null);
});

test('odrzuca przyszłość, zbyt stare i błędne daty', () => {
  for (const zla of [
    '2026-12-28T22:50', '2025-12-28T22:48', '2026-02-31T10:00', '2026-12-01T24:00', '2026-12-01',
    '2026-12-01T10:00:30', '', null, undefined, 5, ['2026-12-01T10:00'],
  ]) {
    assert.notEqual(bladDaty(zla, TERAZ), null, String(zla));
  }
});
