import test from 'node:test'; import assert from 'node:assert/strict';
import * as L from '../logic.js';
const at = (h, m = 0, d = 15) => +new Date(2026, 5, d, h, m), now = at(15);
const baby = { birth: '2026-01-10', due: '' };
test('meseci i kraj meseca', () => {
  assert.equal(L.monthsBetween(new Date(2026, 0, 31), new Date(2026, 1, 28)), 1);
  assert.equal(L.monthsBetween(new Date(2026, 0, 10), new Date(2026, 5, 9)), 4);
});
test('korigovani uzrast samo za prevremeno rođene', () => {
  assert.equal(L.ages({ birth: '2026-01-10', due: '2026-03-10' }, now).dev, 3);
  assert.equal(L.ages({ birth: '2026-01-10', due: '2026-01-20' }, now).dev, 5);
});
test('bez istorije važi sredina norme', () => {
  const p = L.predict([], baby, now, at(14)); assert.equal(p.est, 135); assert.equal(p.trust, 0);
});
test('ritam bebe pomera procenu, ali u granicama', () => {
  const ev = []; for (let d = 5; d < 15; d++) ev.push({ id: 'a' + d, type: 'sleep', start: at(12, 0, d), end: at(13, 0, d) }, { id: 'b' + d, type: 'sleep', start: at(15, 50, d), end: at(16, 30, d) });
  const p = L.predict(ev, baby, now, at(13)); assert.ok(p.est > 150 && p.est <= 187.5, String(p.est));
});
test('kratka dremka skraćuje prozor', () => {
  assert.ok(L.predict([], baby, now, at(14), { start: at(13, 35), end: at(14) }).est < 135);
});
test('stanja: spava, budno, noć', () => {
  assert.equal(L.status([{ id: 1, type: 'sleep', start: at(14), end: null }], baby, now).state, 'asleep');
  assert.equal(L.status([{ id: 1, type: 'sleep', start: at(13), end: at(14) }], baby, now).state, 'awake');
  assert.equal(L.status([{ id: 1, type: 'sleep', start: at(0), end: at(2) }], baby, at(2, 30)).state, 'night');
});
const q = s => L.parseQuick(s, now);
test('brzi unos', () => {
  assert.deepEqual(q('spavao od 13:10 do 14:25'), { type: 'sleep', start: at(13, 10), end: at(14, 25) });
  assert.deepEqual(q('спавала од 13 до 14.30'), { type: 'sleep', start: at(13), end: at(14, 30) });
  assert.deepEqual(q('spavala od 22 do 6'), { type: 'sleep', start: at(22, 0, 14), end: at(6) });
  assert.deepEqual(q('flašica 120ml'), { type: 'feed', mode: 'bottle', start: now, ml: 120 });
  assert.deepEqual(q('bočica 90 ml prije 20 min'), { type: 'feed', mode: 'bottle', start: at(14, 40), ml: 90 });
  assert.deepEqual(q('dojenje leva 12 min'), { type: 'feed', mode: 'breast', start: at(14, 48), side: 'left', min: 12 });
  assert.deepEqual(q('kakio u 14h'), { type: 'diaper', start: at(14), wet: false, dirty: true });
  assert.deepEqual(q('temperatura 37,8'), { type: 'temp', start: now, value: 37.8 });
  assert.deepEqual(q('težina 7,1 kg'), { type: 'weight', start: now, value: 7.1 });
  assert.deepEqual(q('probudila se pre pola sata'), { type: 'wake', start: at(14, 30) });
  assert.deepEqual(q('zaspao u 14:40'), { type: 'sleep', start: at(14, 40) });
  assert.deepEqual(q('slept 45 min'), { type: 'sleep', start: at(14, 15), end: now });
  assert.deepEqual(q('flašica u 23'), { type: 'feed', mode: 'bottle', start: at(23, 0, 14), ml: null });
  assert.equal(q('dobar dan'), null);
});
test('demo: bez preklapanja, najviše jedan san u toku, u svako doba dana', () => {
  for (let h = 0; h < 24; h++) { const n = at(h, 17), s = L.sleepsOf(L.demo(n).events);
    s.forEach((x, i) => { if (i) assert.ok(s[i - 1].end && s[i - 1].end <= x.start, `h${h}`); });
    assert.notEqual(L.status(L.demo(n).events, L.demo(n).baby, n).state, 'stale');
    const w = L.weekStats(L.demo(n).events, n); assert.ok(w.sleep > 11 * L.HOUR && w.sleep < 17 * L.HOUR, String(w.sleep / L.HOUR)); }
});
test('plan se završava noćnim snom', () => { const n = at(9), d = L.demo(n), p = L.planDay(d.events, d.baby, n); assert.ok(p.at(-1).night); });
test('rano uspavljivanje nije dremka', () => {
  const ev = [{ id: 1, type: 'sleep', start: at(12, 0, 14), end: at(13, 0, 14) }, { id: 2, type: 'sleep', start: at(18, 10, 14), end: at(23, 30, 14) }];
  assert.equal(L.avgNap(ev, now), L.HOUR);
});
