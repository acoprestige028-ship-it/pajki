// Čista logika bez DOM-a: norme, predviđanje, plan dana, razumevanje brzog unosa.
export const MIN = 60000, HOUR = 60 * MIN, DAY = 24 * HOUR;

// Opseg budnosti (min): presek opsega Cleveland Clinic i dr Craiga Canaparija;
// kada za uzrast postoji samo jedan izvor, koristi se on.
// Ukupan san (h): AASM za 4-24 meseca, National Sleep Foundation za 0-3 meseca.
export const NORMS = [
  { from: 0, to: 1, wake: [30, 60], naps: null, total: [14, 17] },
  { from: 1, to: 3, wake: [60, 90], naps: [4, 5], total: [14, 17] },
  { from: 3, to: 4, wake: [90, 150], naps: [3, 5], total: [14, 17] },
  { from: 4, to: 5, wake: [90, 150], naps: [3, 4], total: [12, 16] },
  { from: 5, to: 7, wake: [120, 150], naps: [3, 4], total: [12, 16] },
  { from: 7, to: 10, wake: [150, 210], naps: [2, 3], total: [12, 16] },
  { from: 10, to: 12, wake: [180, 240], naps: [2, 2], total: [12, 16] },
  { from: 12, to: 16, wake: [150, 270], naps: [1, 2], total: [11, 14] },
  { from: 16, to: 18, wake: [270, 330], naps: [1, 2], total: [11, 14] },
  { from: 18, to: 999, wake: [300, 360], naps: [1, 1], total: [11, 14] },
];

export const parseDate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const localDate = t => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

export function addMonths(date, n) {
  const d = new Date(date), day = d.getDate();
  d.setDate(1); d.setMonth(d.getMonth() + n);
  d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
  return d;
}
export function monthsBetween(from, now) {
  const a = new Date(from), b = new Date(now);
  let m = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth();
  if (addMonths(a, m) > b) m--;
  return Math.max(0, m);
}
// Korigovani uzrast: termin se koristi samo ako je beba rođena bar 3 nedelje ranije.
export function ages(baby, now) {
  const birth = parseDate(baby.birth), due = baby.due ? parseDate(baby.due) : null;
  const preterm = !!due && due - birth >= 21 * DAY;
  const real = monthsBetween(birth, now);
  return { real, preterm, dev: preterm && real < 24 ? monthsBetween(due, now) : real };
}
export const normFor = m => NORMS.find(n => m >= n.from && m < n.to);

export const sleepsOf = ev => ev.filter(e => e.type === 'sleep').sort((a, b) => a.start - b.start);
const hourOf = t => { const d = new Date(t); return d.getHours() + d.getMinutes() / 60; };
export const isNightHour = t => { const h = hourOf(t); return h >= 20 || h < 5; };
// I uspavljivanje od 17 h je noćni san ako traje duže od 3 sata.
export const isNightSleep = s => { const h = hourOf(s.start); return h >= 18.5 || h < 5 || (h >= 17 && !!s.end && s.end - s.start > 3 * HOUR); };

export function wakeSamples(events, now, days = 14) {
  const s = sleepsOf(events).filter(x => x.end), out = [];
  const all = sleepsOf(events);
  for (const x of s) {
    const next = all.find(y => y.start >= x.end && y.id !== x.id);
    if (!next || x.end < now - days * DAY || isNightHour(x.end)) continue;
    const min = (next.start - x.end) / MIN;
    if (min >= 15 && min <= 480) out.push({ wake: x.end, min });
  }
  return out;
}

// Predviđa sledeći san: norma za uzrast se postepeno zamenjuje ritmom same bebe.
export function predict(events, baby, now, wakeAt, lastNap) {
  const norm = normFor(ages(baby, now).dev), base = (norm.wake[0] + norm.wake[1]) / 2;
  let w = 0, sum = 0, n = 0;
  for (const x of wakeSamples(events, now)) {
    let dh = Math.abs(hourOf(x.wake) - hourOf(wakeAt)); dh = Math.min(dh, 24 - dh);
    const k = 0.5 ** ((now - x.wake) / DAY / 4) * Math.exp(-((dh / 3) ** 2));
    w += k; sum += k * x.min; if (k > 0.1) n++;
  }
  const own = w > 0.05 ? sum / w : null;
  const trust = own ? w / (w + 1.5) : 0;
  let est = own ? own * trust + base * (1 - trust) : base;
  est = Math.max(norm.wake[0] * 0.75, Math.min(norm.wake[1] * 1.25, est));
  const short = !!lastNap && !isNightSleep(lastNap) && norm.from >= 3 && lastNap.end - lastNap.start < 40 * MIN;
  if (short) est *= 0.85;
  const slack = est < 90 ? 10 : 15;
  return { at: wakeAt + est * MIN, from: wakeAt + (est - slack) * MIN, to: wakeAt + (est + slack) * MIN, est, base, own, trust, n, short, norm };
}

export function status(events, baby, now) {
  const s = sleepsOf(events).filter(x => x.start <= now), last = s[s.length - 1];
  if (!last) return { state: 'empty' };
  if (!last.end) return { state: 'asleep', since: last.start, sleep: last };
  if (now - last.end > 14 * HOUR) return { state: 'stale', since: last.end };
  if (isNightHour(last.end)) return { state: 'night', since: last.end };
  return { state: 'awake', since: last.end, next: predict(events, baby, now, last.end, last) };
}

export function avgNap(events, now) {
  const n = sleepsOf(events).filter(s => s.end && !isNightSleep(s) && s.start > now - 7 * DAY);
  return n.length ? n.reduce((a, s) => a + s.end - s.start, 0) / n.length : HOUR;
}
export function planDay(events, baby, now) {
  const st = status(events, baby, now), nap = avgNap(events, now), out = [];
  let wake = st.since, last = null, p = st.next;
  if (st.state === 'asleep') {
    if (isNightSleep(st.sleep)) return out;
    wake = Math.max(now, st.since + nap); last = null; p = null;
  } else if (st.state !== 'awake') return out;
  for (let i = 0; i < 6; i++) {
    p ||= predict(events, baby, now, wake, last);
    const night = hourOf(p.at) >= 18.5 || hourOf(p.at) < 5;
    out.push({ at: p.at, from: p.from, to: p.to, night, len: nap });
    if (night) break;
    wake = Math.max(p.at, now) + nap; last = { start: p.at, end: p.at + nap }; p = null;
  }
  return out;
}

export function overlap(s, a, b, now) { return Math.max(0, Math.min(s.end || now, b) - Math.max(s.start, a)); }

// Dan ide od 6 do 6, da noć ostane u jednom komadu.
export function dayStart(t) { const d = new Date(t); if (d.getHours() < 6) d.setDate(d.getDate() - 1); d.setHours(6, 0, 0, 0); return +d; }
export const nextDay = t => { const d = new Date(t); d.setDate(d.getDate() + 1); return +d; };
export function week(events, now, days = 7) {
  const out = [];
  let d = new Date(dayStart(now)); d.setDate(d.getDate() - days + 1);
  for (let i = 0; i < days; i++) {
    const a = +d, b = nextDay(a), sl = sleepsOf(events).filter(s => overlap(s, a, b, now) > 0);
    out.push({
      a, b, full: b <= now, sleeps: sl,
      feeds: events.filter(e => e.type === 'feed' && e.start >= a && e.start < b),
      sleepMs: sl.reduce((x, s) => x + overlap(s, a, b, now), 0),
      naps: sl.filter(s => s.start >= a && !isNightSleep(s)).length,
      longest: Math.max(0, ...sl.map(s => overlap(s, a, b, now))),
      ml: events.filter(e => e.type === 'feed' && e.ml && e.start >= a && e.start < b).reduce((x, e) => x + e.ml, 0),
      diapers: events.filter(e => e.type === 'diaper' && e.start >= a && e.start < b).length,
    });
    d = new Date(b);
  }
  return out;
}
export function weekStats(events, now) {
  const first = Math.min(...events.map(e => e.start));
  const full = week(events, now, 8).filter(d => d.full && d.a >= first - 6 * HOUR && d.sleepMs > 0);
  const avg = f => full.length ? full.reduce((a, d) => a + f(d), 0) / full.length : null;
  const w = wakeSamples(events, now, 7);
  return { days: full.length, sleep: avg(d => d.sleepMs), naps: avg(d => d.naps), longest: avg(d => d.longest), diapers: avg(d => d.diapers), wake: w.length ? w.reduce((a, x) => a + x.min, 0) / w.length : null };
}

// ---------- Brzi unos ----------
const CYR = { а:'a',б:'b',в:'v',г:'g',д:'d',ђ:'dj',е:'e',ж:'z',з:'z',и:'i',ј:'j',к:'k',л:'l',љ:'lj',м:'m',н:'n',њ:'nj',о:'o',п:'p',р:'r',с:'s',т:'t',ћ:'c',у:'u',ф:'f',х:'h',ц:'c',ч:'c',џ:'dz',ш:'s' };
export const fold = s => s.toLowerCase().replace(/[а-џ]/g, c => CYR[c] ?? c).replace(/đ/g, 'dj').normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function parseQuick(text, now) {
  let s = ' ' + fold(text).replace(/(\d),(\d)/g, '$1.$2') + ' ';
  const at = (h, m) => { const d = new Date(now); d.setHours(+h, +(m || 0), 0, 0); if (d > now + MIN) d.setDate(d.getDate() - 1); return +d; };
  const T = '([01]?\\d|2[0-3])(?:[:.]([0-5]\\d)|\\s?h\\b)', L = '([01]?\\d|2[0-3])(?:[:.]([0-5]\\d))?\\s?h?';
  let start = null, end = null, dur = null, m;
  const cut = x => { s = s.replace(x[0], ' '); };
  const isTemp = /temp|fever|groznic/.test(s);
  if ((m = s.match(new RegExp(`\\b(?:od|from)\\s+${L}\\s+(?:do|to|until)\\s+${L}(?=\\s)`))) || (m = s.match(new RegExp(`\\b${T}\\s*[-–]\\s*${T}(?=\\s)`)))) {
    end = at(m[3], m[4]); start = at(m[1], m[2]);
    while (start > end) { const d = new Date(start); d.setDate(d.getDate() - 1); start = +d; }
    cut(m);
  }
  const span = (h, mi) => (h ? +h * 60 : 0) + (mi ? +mi : 0);
  if (start == null) {
    if (m = s.match(/\b(?:pre|prije)\s+(?:(\d+(?:\.\d+)?)\s*(?:h|sata?|sati)\b\s*(?:i\s*)?)?(?:(\d+)\s*min\w*)?/)) { const v = span(m[1], m[2]); if (v) { start = now - v * MIN; cut(m); } }
    if (start == null && (m = s.match(/\b(\d+)\s*(min\w*|h|hours?)\s+ago\b/))) { start = now - m[1] * (m[2][0] === 'h' ? 60 : 1) * MIN; cut(m); }
    if (start == null && (m = s.match(/\b(?:pre|prije)\s+(pola sata|sat vremena|sat)\b/))) { start = now - (m[1] === 'pola sata' ? 30 : 60) * MIN; cut(m); }
    if (start == null && (m = s.match(new RegExp(`\\b(?:u|at)\\s+${L}(?=\\s)`)))) { start = at(m[1], m[2]); cut(m); }
    if (start == null && !isTemp && (m = s.match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/))) { start = at(m[1], m[2]); cut(m); }
  }
  if (m = s.match(/\b(\d+(?:\.\d+)?)\s*(?:h|sata?|sati|hours?)\b(?:\s*(?:i\s*)?(\d+)\s*min\w*)?/)) { dur = span(m[1], m[2]); cut(m); }
  else if (m = s.match(/\b(\d+)\s*min\w*/)) { dur = +m[1]; cut(m); }
  else if (/pola sata|half an hour/.test(s)) dur = 30;
  else if (/\bsat vremena\b/.test(s)) dur = 60;
  const num = (s.match(/\d+(?:\.\d+)?/) || [])[0];
  const when = start ?? now;

  if (isTemp || /°/.test(s)) return num >= 34 && num <= 43 ? { type: 'temp', start: when, value: +num } : null;
  if (/\bkg\b|tezin|\btezi\b|weigh/.test(s)) return num >= 0.5 && num < 30 ? { type: 'weight', start: when, value: +num } : null;
  if (/probud|budan|budna|budno|ustao|ustala|woke|awake/.test(s)) return { type: 'wake', start: when };
  if (/\bspav|zaspa|odspav|\bsan\b|drem|drijem|\bslept|sleep|\bnap/.test(s)) {
    if (end) return { type: 'sleep', start, end };
    if (dur) return start != null ? (start + dur * MIN > now + MIN ? null : { type: 'sleep', start, end: start + dur * MIN }) : { type: 'sleep', start: now - dur * MIN, end: now };
    return { type: 'sleep', start: when };
  }
  const left = /\blev|\blijev|\bleft/.test(s), right = /\bdesn|\bright/.test(s);
  if (/doji|dojen|podoj|\bsis|grud|breast|nurs/.test(s)) {
    if (end && !dur) dur = (end - start) / MIN;
    return { type: 'feed', mode: 'breast', start: start ?? now - (dur || 0) * MIN, side: left && right ? 'both' : left ? 'left' : right ? 'right' : null, min: dur ? Math.round(dur) : null };
  }
  if (/flas|boc|\bml\b|formul|bottle|adaptiran/.test(s)) return { type: 'feed', mode: 'bottle', start: when, ml: num >= 5 && num <= 400 ? +num : null };
  if (/kasic|pire|jeo|jela|jelo|ruca|solid|puree/.test(s)) return { type: 'feed', mode: 'solid', start: when, note: text.trim() };
  const dirty = /kak|stolic|poop|\bpoo\b|dirty/.test(s), wet = /pisk|mokr|\bpee|\bwet/.test(s);
  if (dirty || wet || /pelen|diaper|nappy/.test(s)) return { type: 'diaper', start: when, wet: wet || !dirty, dirty };
  if (/\blek|lijek|sirup|kapi|vitamin|medic/.test(s)) return { type: 'med', start: when, note: text.trim() };
  return null;
}

// ---------- Primer podataka (deterministički) ----------
export function demo(now) {
  let seed = 7; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647, j = (a, b) => a + r() * (b - a);
  const ev = []; let id = 1;
  const add = e => { if (e.start <= now) ev.push({ id: 'd' + id++, ...e }); };
  const sleep = (a, b) => add({ type: 'sleep', start: a, end: b <= now ? b : null });
  const base = dayStart(now); let side = 'left';
  for (let i = -8; i <= 0; i++) {
    const d0 = new Date(base); d0.setDate(d0.getDate() + i); d0.setHours(6, 30);
    let t = +d0 + j(-15, 25) * MIN;
    const feed = at => { if (r() < 0.6) { side = side === 'left' ? 'right' : 'left'; add({ type: 'feed', mode: 'breast', start: at, side, min: Math.round(j(9, 19)) }); } else add({ type: 'feed', mode: 'bottle', start: at, ml: Math.round(j(11, 16)) * 10 }); };
    const wins = [118, 138, 146, 160], lens = [62, 92, 48];
    for (let k = 0; k < 4; k++) {
      feed(t + j(6, 16) * MIN);
      add({ type: 'diaper', start: t + j(2, 6) * MIN, wet: true, dirty: r() < 0.35 });
      t += (wins[k] + j(-9, 9)) * MIN;
      if (k < 3) { const e = t + (lens[k] + j(-8, 14)) * MIN; sleep(t, e); t = e; }
    }
    feed(t - 25 * MIN);
    const wakeups = r() < 0.5 ? 1 : 2, morning = new Date(d0); morning.setDate(morning.getDate() + 1); morning.setHours(6, 10);
    let a = t;
    for (let k = 1; k <= wakeups; k++) { const w = t + (+morning - t) * k / (wakeups + 1) + j(-20, 20) * MIN; sleep(a, w); feed(w + 4 * MIN); a = w + j(18, 32) * MIN; }
    sleep(a, +morning);
  }
  const birth = localDate(addMonths(new Date(now), -5).getTime() - 9 * DAY);
  [[0, 3.42], [1, 4.3], [2, 5.2], [3, 5.95], [4, 6.6], [5, 7.1]].forEach(([m, value]) => add({ type: 'weight', start: +addMonths(parseDate(birth), m) + 10 * HOUR, value }));
  return { v: 1, demo: true, baby: { name: 'Vuk', birth, due: '' }, country: 'RS', lang: 'sr', vacc: { 'RS-0': true, 'RS-1': true, 'RS-2': true, 'RS-3': true }, events: ev };
}
