import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { RAW, KEYS, cyr, make } from '../i18n.js'; import { VACC } from '../vaccines.js';
const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
test('svaki korišćen ključ postoji i ima engleski', () => {
  const used = [...src.matchAll(/\bt\('(\w+)'/g)].map(m => m[1]).filter(k => !['call', 'n_'].includes(k));
  for (const k of used) assert.ok(RAW[k], k);
  for (const k of KEYS) assert.ok(RAW[k].length === 4 && RAW[k][0] && RAW[k][3], k);
  for (const c of Object.values(VACC)) for (const r of c.rows) for (const k of [...r.v, r.n].filter(Boolean)) assert.ok(RAW[k], k);
});
test('iste promenljive u svim jezicima', () => { const v = s => [...s.matchAll(/\{\w+\}/g)].map(x => x[0]).sort().join(); for (const k of KEYS) for (const s of RAW[k]) if (s) assert.equal(v(s), v(RAW[k][0]), k); });
test('ćirilica', () => { assert.equal(cyr('Ljubav, njanja, 5 min, đak, Žutko'), 'Љубав, њања, 5 min, ђак, Жутко'); assert.equal(make('cyr')('sAsleep', { t: '12:00' }).includes('12:00'), true); });
