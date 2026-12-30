import * as L from './logic.js';
import { VACC, EMERGENCY } from './vaccines.js';
import { make, LANGS, LOCALE } from './i18n.js';
import { draw } from './window.js';
import { dial } from './dial.js';

const KEY = 'pajki.v1', { MIN, HOUR, DAY } = L, $ = s => document.querySelector(s), body = document.body;
const TABS = [['danas', 'today', 'M4 21V9l8-6 8 6v12zM12 3v18M4 13h16'], ['ritam', 'rhythm', 'M4 6h9M16 6h4M4 12h4M11 12h9M4 18h11M18 18h2'], ['zdravlje', 'health', 'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z'], ['predaja', 'handover', 'M4 5h16v11H11l-5 4v-4H4zM8 9h8M8 12h5'], ['profil', 'profile', 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6']];
const ICON = { sleep: 'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10z', wake: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.500 17.500L19 19M19 5l-1.500 1.500M6.500 17.500L5 19', breast: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11zM9.500 14a2.500 2.500 0 0 0 2.500 2.500', bottle: 'M10 2h4v3h-4zM8 5h8v3H8zM7 11a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM7 14h4M7 18h4', solid: 'M4 11h16a8 8 0 0 1-16 0zM14 11l5-8', diaper: 'M3 6h18v4a9 9 0 0 1-18 0zM3 10c5 0 6 4 6 8M21 10c-5 0-6 4-6 8', temp: 'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v8', med: 'M5 12l7-7a4 4 0 0 1 6 6l-7 7a4 4 0 0 1-6-6zM9 9l5 5', weight: 'M4 20l2-12h12l2 12zM12 8a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5', other: 'M12 5v14M5 12h14' };
const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ---------- Stanje ----------
// U primeru sat pomera klizač; sa pravim podacima uvek važi pravo vreme.
let demoMin = 915;
const clock = () => { if (typeof S !== 'undefined' && S && !S.demo) return Date.now(); const d = new Date(); d.setHours(0, demoMin, 0, 0); return +d; };
var S;
let canStore = true; S = load();
let t = make(S.lang), viewDay = 0, hand = 'gran', gran = false, form = null;
function valid(d) {
  const num = x => typeof x === 'number' && isFinite(x);
  if (!d || d.v !== 1 || !d.baby || !/^\d{4}-\d\d-\d\d$/.test(d.baby.birth) || !Array.isArray(d.events)) return null;
  const events = d.events.filter(e => e && (e.type in ICON) && num(e.start) && (e.end == null || num(e.end))).map((e, i) => ({ ...e, id: String(e.id ?? i).replace(/[^\w-]/g, ''), ...(e.type === 'sleep' ? { end: e.end ?? null } : {}) }));
  return { v: 1, demo: !!d.demo, baby: { name: String(d.baby.name || '').slice(0, 40), birth: d.baby.birth, due: /^\d{4}-\d\d-\d\d$/.test(d.baby.due) ? d.baby.due : '' }, country: VACC[d.country] ? d.country : 'RS', lang: LANGS[d.lang] ? d.lang : 'sr', vacc: d.vacc && typeof d.vacc === 'object' ? d.vacc : {}, look: d.look === 'sky' ? 'sky' : 'window', events };
}
function load() {
  let d = null; try { d = valid(JSON.parse(localStorage.getItem(KEY))); } catch (e) { if (!(e instanceof SyntaxError)) canStore = false; }
  if (d && !d.demo) return d;
  const n = L.demo(clock());
  n.look = d?.look || 'window'; n.lang = d?.lang || 'sr'; n.country = d?.country || 'RS';
  return n;
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); canStore = true; } catch { canStore = false; } }
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

// ---------- Format ----------
const hm = x => { const d = new Date(x); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const dur = ms => { const m = Math.max(0, Math.round(ms / MIN)), h = Math.floor(m / 60); return h ? `${h} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`; };
const round5 = x => Math.round(x / 5 / MIN) * 5 * MIN;
const dec = (x, n = 1) => x.toLocaleString(LOCALE[S.lang], { maximumFractionDigits: n });
const date = (x, o = { day: 'numeric', month: 'short' }) => new Date(x).toLocaleDateString(LOCALE[S.lang], o);
const local = x => x == null ? '' : `${L.localDate(x)}T${hm(x)}`;
const who = () => S.baby.name || t('bBaby');
const kind = e => e.type === 'feed' ? e.mode : e.type;
function detail(e) {
  if (e.type === 'sleep') return e.end ? `${hm(e.end)} · ${dur(e.end - e.start)}` : t('asleepFor', { d: dur(clock() - e.start) });
  if (e.type === 'feed') return [e.side && t(e.side).toLowerCase(), e.min && `${e.min} min`, e.ml && `${e.ml} ml`, e.note].filter(Boolean).join(', ');
  if (e.type === 'diaper') return t(e.wet && e.dirty ? 'wetdirty' : e.dirty ? 'dirty' : 'wet').toLowerCase();
  if (e.type === 'temp') return `${dec(e.value)} °C`;
  if (e.type === 'weight') return `${dec(e.value, 2)} kg`;
  return e.note || '';
}

// ---------- Izmene ----------
let toastT;
function toast(msg, undo) {
  $('#toast').innerHTML = `<div><span>${esc(msg)}</span>${undo ? `<button id="undo">${t('undo')}</button>` : ''}</div>`;
  if (undo) $('#undo').onclick = () => { S.events = undo; save(); render(); $('#toast').innerHTML = ''; };
  clearTimeout(toastT); toastT = setTimeout(() => $('#toast').innerHTML = '', 6500);
}
function check(e) {
  const now = clock();
  if (!isFinite(e.start)) return 'errVal';
  if (e.start > now + MIN || (e.end && e.end > now + MIN)) return 'errFuture';
  if (e.type === 'sleep') {
    if (e.end != null && e.end <= e.start) return 'errOrder';
    if (S.events.some(x => x.type === 'sleep' && x.id !== e.id && x.start < (e.end ?? Infinity) && (x.end ?? Infinity) > e.start)) return 'errOverlap';
  }
  return null;
}
function put(e) {
  const err = check(e); if (err) return err;
  const before = S.events.slice(), i = S.events.findIndex(x => x.id === e.id);
  S.events = i < 0 ? [...S.events, { ...e, id: newId() }] : S.events.map(x => x.id === e.id ? e : x);
  save(); render();
  const young = L.ages(S.baby, clock()).real < 3;
  toast(e.type === 'temp' && young && e.value >= 38 ? t('feverAlert', { v: dec(e.value) }) : t('saved', { x: [t(kind(e)).toLowerCase(), detail(e)].filter(Boolean).join(', ') }), before);
  return null;
}
function wake(at = clock()) {
  const open = S.events.find(e => e.type === 'sleep' && !e.end);
  if (!open) return at > clock() + MIN ? 'errFuture' : 'quickBad';
  return put({ ...open, end: Math.max(at, open.start + MIN) === at ? at : (at < open.start ? NaN : open.start + MIN) });
}
function toggleSleep() { const err = S.events.some(e => e.type === 'sleep' && !e.end) ? wake() : put({ type: 'sleep', start: clock(), end: null }); if (err) toast(t(err)); }

// ---------- Danas ----------
function heroData(now) {
  const st = L.status(S.events, S.baby, now), n = st.next;
  if (st.state === 'asleep') return { h: t('asleepFor', { d: dur(now - st.since) }), s: t('sAsleep', { t: hm(st.since) }), p: 1, night: true };
  if (st.state === 'night') return { h: t('nightWake'), s: t('sNight', { d: dur(now - st.since) }), p: 1, night: true };
  if (st.state !== 'awake') return { h: t('startFirst'), s: t('sEmpty'), p: .3 };
  const at = round5(n.at), late = new Date(at).getHours() * 60 + new Date(at).getMinutes() >= 1110;
  const h = now > n.to ? t('windowPast') : now >= n.from ? t('windowNow') : t(late ? 'nextNight' : 'nextSleep', { t: hm(at) });
  const m = L.ages(S.baby, now).dev;
  const why = [t('whyBase', { m, a: dur(n.norm.wake[0] * MIN), b: dur(n.norm.wake[1] * MIN) }), n.own ? t('whyOwn', { d: dur(round5(n.own * MIN)), p: Math.round(n.trust * 100) }) : t('whyNew'), n.short && t('whyShort'), t('whyCav')].filter(Boolean);
  return { h, s: t('sAwake', { d: dur(now - st.since), a: hm(round5(n.from)), b: hm(round5(n.to)) }), p: (now - st.since) / (n.at - st.since), why };
}
// Podaci za izgled „Sat dana“: krug od 6 do 6 sa snom, hranjenjem, planom i prozorom.
function dialArt(now, d) {
  const st = L.status(S.events, S.baby, now), n = st.next, a = L.dayStart(now); let big = hm(now), small = '';
  if (st.state === 'asleep') { big = dur(now - st.since); small = t('dialAsleep'); d.h = t('skyAsleep', { n: who() }); }
  else if (st.state === 'awake') [big, small] = now > n.to ? ['+' + dur(now - n.to), t('dialLate')] : now >= n.from ? [t('dialNow'), ''] : [dur(round5(n.at) - now), t('dialTo')];
  return dial({
    now, a, night: d.night, big: esc(big), small: esc(small), label: esc(d.h), win: n && [n.from, n.to], plan: L.planDay(S.events, S.baby, now),
    sleeps: L.sleepsOf(S.events).filter(s => (s.end ?? now) > a && s.start < now).map(s => [Math.max(s.start, a), Math.min(s.end ?? now, now)]),
    feeds: S.events.filter(e => e.type === 'feed' && e.start >= a && e.start <= now).map(e => e.start),
  });
}
function hero() {
  const now = clock(), d = heroData(now), el = $('#hero'); if (!el) return;
  const sk = S.look === 'sky' ? dialArt(now, d) : null; el.style.background = sk ? sk.bg : ''; el.style.color = sk ? sk.ink : '';
  const open = el.querySelector('details')?.open;
  el.innerHTML = `<div class="in">${sk ? sk.svg : draw(d.p, d.night, esc(d.h))}<div class="say"><h1>${esc(d.h)}</h1><p>${esc(d.s)}</p>${d.why ? `<details class="full"${open ? ' open' : ''}><summary>${t('whyT')}</summary><ul>${d.why.map(x => `<li>${x}</li>`).join('')}</ul></details>` : ''}<p class="full"><button class="txt" data-look="${sk ? 'window' : 'sky'}">${t('lookSw')}: ${t(sk ? 'look_window' : 'look_sky')}</button></p></div></div>`;
}
const lastSide = () => { const f = S.events.filter(e => e.mode === 'breast' && (e.side === 'left' || e.side === 'right')).sort((a, b) => b.start - a.start)[0]; return f && (f.side === 'left' ? 'right' : 'left'); };
function ago(type, mode) { const e = S.events.filter(x => x.type === type && (!mode || x.mode === mode)).sort((a, b) => b.start - a.start)[0]; return e ? hm(e.start) : ''; }
function today() {
  const now = clock(), asleep = S.events.some(e => e.type === 'sleep' && !e.end), side = lastSide(), plan = L.planDay(S.events, S.baby, now);
  return `<section class="hero" id="hero"></section>
<section class="band"><div class="in"><div class="acts">
<button class="pri" data-do="sleep">${ic(asleep ? ICON.wake : ICON.sleep)}${t(asleep ? 'wokeBtn' : 'asleepBtn')}</button>
<button data-add="breast" class="${gran ? 'x' : ''}">${ic(ICON.breast)}${t('breast')}<em>${side ? t('nextSide', { s: t(side).toLowerCase() }) : ''}</em></button>
<button data-add="bottle">${ic(ICON.bottle)}${t('bottle')}<em>${ago('feed', 'bottle')}</em></button>
<button data-add="diaper">${ic(ICON.diaper)}${t('diaper')}<em>${ago('diaper')}</em></button>
<button data-add="other" class="x">${ic(ICON.other)}${t('other')}<em></em></button></div>
${gran ? `<p style="margin-top:20px"><button class="txt" data-do="granoff">${t('granOff')}</button></p>` : ''}
<form class="quick full" id="qf"><label for="quick">${t('quick')}</label><input id="quick" autocomplete="off" placeholder="${t('quickPh')}"><button class="pri">${t('save')}</button><small id="qh">${t('quickHint')}</small></form></div></section>
<section class="band full" style="padding-top:8px"><div class="in two"><div><h2>${t('plan')}</h2>${plan.length ? `<ol class="plan">${plan.map(p => `<li>${ic(p.night ? ICON.sleep : TABS[0][2])}<span>${t(p.night ? 'planNight' : 'planNap')}<br><small>${p.night ? '' : '~' + dur(round5(p.len))}</small></span><b>${hm(round5(p.at))}</b></li>`).join('')}</ol>` : `<p class="mute">${t('planNone')}</p>`}
<h2 style="margin-top:34px">${t('noise')}</h2><div class="row seg">${['rain', 'dryer', 'shh'].map(k => `<button data-noise="${k}" aria-pressed="${noise.k === k}">${t('n_' + k)}</button>`).join('')}</div><p style="margin-top:8px"><small>${t('noiseHint')}</small></p></div>
<div id="log">${logHtml()}</div></div></section>`;
}
function logHtml() {
  const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - viewDay); const a = +d, b = L.nextDay(a);
  const ev = S.events.filter(e => (e.start >= a && e.start < b) || (e.type === 'sleep' && e.start < a && (e.end ?? clock()) > a)).sort((x, y) => y.start - x.start);
  const name = viewDay ? viewDay === 1 ? t('logYest') : date(a, { weekday: 'short', day: 'numeric', month: 'short' }) : t('logToday');
  return `<div class="row sp" style="margin-bottom:8px"><h2 style="margin:0">${t('log')}, ${name}</h2><span class="row"><button data-day="1" aria-label="${t('prev')}">${ic('M15 5l-7 7 7 7')}</button><button data-day="-1" aria-label="${t('next')}"${viewDay ? '' : ' disabled style="opacity:.35"'}>${ic('M9 5l7 7-7 7')}</button></span></div>
${ev.length ? `<ul class="log">${ev.map(e => `<li><button data-edit="${esc(e.id)}"><time>${hm(e.start)}</time>${ic(ICON[kind(e)])}<span>${t(kind(e))}<br><small>${esc(detail(e))}</small></span><small>${t('edit')}</small></button></li>`).join('')}</ul>` : `<p class="mute">${t('logEmpty')}</p>`}`;
}

// ---------- Ritam ----------
function rhythm() {
  const now = clock(), W = L.week(S.events, now), s = L.weekStats(S.events, now), n = L.normFor(L.ages(S.baby, now).dev);
  const h = s.sleep / HOUR, head = !s.days ? 'sumNone' : h < n.total[0] ? 'sumLow' : h > n.total[1] ? 'sumHigh' : 'sumIn', name = d => date(d.a, { weekday: 'short', day: 'numeric' });
  const pos = (x, d) => (x - d.a) / (d.b - d.a) * 100;
  return `<section class="band"><div class="in"><h1>${esc(t(head, { n: who() }))}</h1>
<div class="stats">${[[t('avgSleep'), s.days ? dur(s.sleep) : '–', t('rec', { a: n.total[0], b: n.total[1] })], [t('avgLong'), s.days ? dur(s.longest) : '–', ''], [t('avgNaps'), s.days ? dec(s.naps) : '–', n.naps ? t('usual', { a: n.naps[0] === n.naps[1] ? n.naps[0] : n.naps.join('–') }) : ''], [t('avgWake'), s.wake ? dur(s.wake * MIN) : '–', `${dur(n.wake[0] * MIN)} – ${dur(n.wake[1] * MIN)}`]].map(([a, b, c]) => `<div><span>${a}</span><b>${b}</b><small>${c}</small></div>`).join('')}</div>
<p style="margin-top:14px"><small>${t('statNote', { n: s.days })}</small></p></div></section>
<section class="band" style="padding-top:8px"><div class="in"><h2>${t('rhythmT')}</h2><div class="key"><span>${t('sleep')}</span><span class="f">${t('feedS')}</span></div>
<div class="ras">${W.map(d => `<small>${name(d)}</small><div class="t">${d.sleeps.map(x => { const a = Math.max(0, pos(x.start, d)), b = Math.min(100, pos(x.end ?? now, d)); return `<i tabindex="0" role="img" style="left:${a}%;width:${b - a}%" data-tip="${hm(x.start)}–${x.end ? hm(x.end) : '…'} · ${dur((x.end ?? now) - x.start)}" aria-label="${t('sleep')} ${hm(x.start)}, ${dur((x.end ?? now) - x.start)}"></i>`; }).join('')}${d.feeds.map(f => `<i class="f" style="left:${pos(f.start, d)}%" data-tip="${hm(f.start)} · ${esc(t(f.mode))} ${esc(detail(f))}"></i>`).join('')}</div>`).join('')}<span></span><div class="ax">${['06', '12', '18', '00', '06'].map((x, i) => `<span style="left:${i * 25}%">${x}</span>`).join('')}</div></div>
<details style="margin-top:22px"><summary>${t('table')}</summary><div class="scroll"><table><thead><tr>${['colDay', 'colSleep', 'colNaps', 'colLong', 'colFeeds'].map(k => `<th>${t(k)}</th>`).join('')}</tr></thead><tbody>${W.map(d => `<tr><td>${name(d)}</td><td>${dur(d.sleepMs)}</td><td>${d.naps}</td><td>${dur(d.longest)}</td><td>${d.feeds.length}</td></tr>`).join('')}</tbody></table></div></details></div></section>`;
}

// ---------- Zdravlje ----------
function health() {
  const now = clock(), birth = L.parseDate(S.baby.birth), C = VACC[S.country], done = i => !!S.vacc[`${S.country}-${i}`], nextI = C.rows.findIndex((r, i) => !done(i));
  const kg = S.events.filter(e => e.type === 'weight').sort((a, b) => a.start - b.start), last = kg[kg.length - 1];
  return `<section class="band"><div class="in"><h1>${nextI < 0 ? t('vaccAll') : esc(t('vaccNext', { x: C.rows[nextI].v.map(k => t(k)).join(' + ') }))}</h1></div></section>
<section class="band" style="padding-top:0"><div class="in two"><div><h2>${t('vaccT')}, ${t(S.country)}</h2><ul class="vac">${C.rows.map((r, i) => { const a = L.addMonths(birth, r.m), o = { day: 'numeric', month: 'short', year: 'numeric' }; return `<li><label class="${i === nextI ? 'due' : ''}"><input type="checkbox" id="vac-${i}" data-vac="${i}"${done(i) ? ' checked' : ''}><span><b>${r.v.map(k => t(k)).join(' + ')}</b><small>${r.m ? r.to ? t('toD', { a: date(a, o), b: date(L.addMonths(birth, r.to), o) }) : t('fromD', { d: date(a, o) }) : t('birthW')}${r.n ? '<br>' + t(r.n) : ''}</small></span></label></li>`; }).join('')}</ul>
<p style="margin-top:14px"><small>${t('vaccNote')} ${C.note ? t(C.note) : ''} ${t('source')}: <a href="${C.url}" style="color:inherit">${C.src}</a></small></p></div>
<div><div class="row sp" style="margin-bottom:14px"><h2 style="margin:0">${t('weightT')}${last ? `: ${dec(last.value, 2)} kg` : ''}</h2><button data-add="weight">${t('add')}</button></div>${kg.length > 1 ? '<svg id="kg" width="100%" height="200" role="img"></svg>' : kg.length ? '' : `<p class="mute">${t('weightNone')}</p>`}
<h2 style="margin-top:36px">${t('safeT')}</h2><p>${t('safe')}</p></div></div></section>
<section class="band call"><div class="in two"><div><h2>${t('callT')}</h2><ul>${[1, 2, 3, 4].map(i => `<li>${t('call' + i)}</li>`).join('')}</ul><p>${t('callNote')}</p></div><div><h2>${t('callNo')}</h2><a href="tel:${EMERGENCY[S.country]}">${EMERGENCY[S.country]}</a></div></div></section>`;
}
function kgChart() {
  const el = $('#kg'); if (!el) return;
  const d = S.events.filter(e => e.type === 'weight').sort((a, b) => a.start - b.start), w = el.clientWidth, hi = Math.ceil(Math.max(...d.map(e => e.value))), lo = Math.floor(Math.min(...d.map(e => e.value))), x0 = d[0].start, x1 = d[d.length - 1].start, X = v => 30 + (v - x0) / (x1 - x0 || 1) * (w - 50), Y = v => 170 - (v - lo) / (hi - lo || 1) * 150, step = Math.ceil((hi - lo) / 4) || 1;
  let g = ''; for (let v = lo; v <= hi; v += step) g += `<path d="M30 ${Y(v)}H${w}" stroke="var(--line)"/><text x="0" y="${Y(v) + 4}">${v}</text>`;
  el.setAttribute('aria-label', d.map(e => `${date(e.start)} ${dec(e.value, 2)} kg`).join(', '));
  el.innerHTML = `<g font-size="13" fill="var(--mute)">${g}<text x="30" y="194">${date(x0)}</text><text x="${w}" y="194" text-anchor="end">${date(x1)}</text></g><polyline points="${d.map(e => X(e.start) + ',' + Y(e.value)).join(' ')}" fill="none" stroke="var(--sleep)" stroke-width="2" stroke-linejoin="round"/>${d.map(e => `<g data-tip="${date(e.start)} · ${dec(e.value, 2)} kg"><circle cx="${X(e.start)}" cy="${Y(e.value)}" r="14" fill="transparent"/><circle cx="${X(e.start)}" cy="${Y(e.value)}" r="5" fill="var(--sleep)" stroke="var(--bg)" stroke-width="2"/></g>`).join('')}`;
}

// ---------- Predaja ----------
function message() {
  const now = clock(), st = L.status(S.events, S.baby, now), out = [], last = f => S.events.filter(f).sort((a, b) => b.start - a.start)[0], line = e => [t(kind(e)).toLowerCase(), detail(e)].filter(Boolean).join(', ');
  const head = t('mHead', { n: who(), m: L.ages(S.baby, now).real });
  if (hand === 'gran') {
    out.push(head);
    if (st.state === 'asleep') out.push(t('mAsleep', { t: hm(st.since) }));
    if (st.state === 'awake' || st.state === 'night') out.push(t('mAwake', { t: hm(st.since) }));
    if (st.next && now < st.next.to) out.push(t('mNext', { a: hm(round5(st.next.from)), b: hm(round5(st.next.to)) }));
    const f = last(e => e.type === 'feed' && e.start > now - DAY), d = last(e => e.type === 'diaper' && e.start > now - DAY);
    if (f) out.push(t('mFeed', { t: hm(f.start), x: line(f) })); if (d) out.push(t('mDiaper', { t: hm(d.start), x: detail(d) }));
    S.events.filter(e => e.type === 'med' && L.localDate(e.start) === L.localDate(now)).forEach(e => out.push(t('mMed', { t: hm(e.start), x: detail(e) })));
    out.push(t('mSafe'), `${t('callNo')}: ${EMERGENCY[S.country]}`);
  } else {
    const s = L.weekStats(S.events, now), W = L.week(S.events, now, 8).filter(d => d.full && d.sleepMs), tp = S.events.filter(e => e.type === 'temp' && e.start > now - 7 * DAY).sort((a, b) => b.value - a.value)[0], k = last(e => e.type === 'weight');
    out.push(`${t('dHead')}: ${head}`);
    if (s.days) out.push(`${t('avgSleep')}: ${dur(s.sleep)}`, `${t('avgLong')}: ${dur(s.longest)}`, `${t('avgNaps')}: ${dec(s.naps)}`, `${t('dFeeds')}: ${dec(W.reduce((a, d) => a + d.feeds.length, 0) / W.length)}`, `${t('dDiap')}: ${dec(s.diapers)}`);
    if (k) out.push(`${t('weight')}: ${dec(k.value, 2)} kg (${date(k.start)})`); if (tp) out.push(`${t('dTemp')}: ${dec(tp.value)} °C (${date(tp.start)} ${hm(tp.start)})`);
  }
  return out.join('\n');
}
const handoverV = () => `<section class="band"><div class="in" style="max-width:720px"><h1>${t('handT')}</h1><p style="margin:12px 0 20px">${t('handSub')}</p><div class="row seg">${[['gran', 'forGran'], ['doc', 'forDoc']].map(([k, l]) => `<button data-hand="${k}" aria-pressed="${hand === k}">${t(l)}</button>`).join('')}</div><pre id="msg">${esc(message())}</pre><button class="pri" data-do="copymsg">${t('copy')}</button>
<h2 style="margin-top:44px">${t('granMode')}</h2><div class="row"><button data-do="gran">${t('granMode')}</button><span class="mute">${t('granHint')}</span></div></div></section>`;

// ---------- Profil ----------
const opts = (o, v) => Object.entries(o).map(([k, l]) => `<option value="${k}"${k === v ? ' selected' : ''}>${l}</option>`).join('');
const babyFields = b => `<label for="f-name">${t('pName')}<input id="f-name" name="name" maxlength="40" value="${esc(b.name)}" autocomplete="off"></label><label for="f-birth">${t('pBirth')}<input id="f-birth" name="birth" type="date" required max="${L.localDate(Date.now())}" value="${b.birth}"></label><label for="f-due">${t('pDue')}<input id="f-due" name="due" type="date" value="${b.due || ''}"><small>${t('pDueH')}</small></label><label for="f-country">${t('pCountry')}<select id="f-country" name="country">${opts({ RS: t('RS'), HR: t('HR'), BA: t('BA') }, S.country)}</select></label><p class="bad" id="err" role="alert"></p>`;
const profile = () => `<section class="band"><div class="in two"><div><h1 style="margin-bottom:24px">${esc(S.baby.name || t('profile'))}</h1><form id="pf">${babyFields(S.baby)}<button class="pri">${t('save')}</button></form><h2 style="margin-top:36px">${t('lookT')}</h2><div class="row seg">${[['window', t('look_window')], ['sky', t('look_sky')]].map(([k, l]) => `<button data-look="${k}" aria-pressed="${(S.look || 'window') === k}">${l}</button>`).join('')}</div></div>
<div>${window.top === window && !matchMedia('(display-mode: standalone)').matches && !navigator.standalone ? `<h2>${t('instT')}</h2><p style="margin-bottom:32px">${t('inst')}</p>` : ''}<h2>${t('privT')}</h2><p style="margin-bottom:14px">${t('priv')}</p><div class="row"><button data-do="backup">${t('backup')}</button></div><form id="rf" style="margin-top:22px"><label for="restore">${t('restoreL')}<textarea id="restore" rows="4"></textarea></label><button>${t('restore')}</button></form>
<div class="row" style="margin-top:30px">${S.demo ? '' : `<button class="txt bad" data-do="demo">${t('showDemo')}</button>`}</div></div></div></section>`;

// ---------- Forme ----------
function openForm(type, e, vals) {
  const T = e ? kind(e) : type, now = clock(); form = { type: T, id: e?.id || null };
  const time = (id, l, v, h) => `<label for="${id}">${t(l)}<input id="${id}" name="${id}" type="datetime-local" value="${local(v)}"><small>${h ? t(h) : ''}</small></label>`;
  const radio = (n, l, o, v) => `<fieldset class="opt"><legend>${t(l)}</legend>${o.map(k => `<label><input type="radio" id="${n}-${k}" name="${n}" value="${k}"${k === v ? ' checked' : ''}>${t(k)}</label>`).join('')}</fieldset>`;
  const num = (id, l, v, step, min, max, req) => `<label for="${id}">${t(l)}<input id="${id}" name="${id}" type="number" inputmode="decimal" step="${step}" min="${min}" max="${max}" value="${v ?? ''}"${req ? ' required' : ''}></label>`;
  const lastMl = S.events.filter(x => x.ml).sort((a, b) => b.start - a.start)[0]?.ml, start = time('start', 'fTime', e?.start, e ? '' : 'fNow');
  const F = {
    other: () => `<div class="opt">${['sleep', 'solid', 'temp', 'med', 'weight'].map(k => `<button type="button" data-add="${k}" style="display:grid;justify-items:center;gap:6px;padding-inline:4px">${ic(ICON[k])}${t(k)}</button>`).join('')}</div>`,
    sleep: () => time('start', 'fStart', e?.start ?? now - HOUR) + time('end', 'fEnd', e ? e.end : now, 'fOngoing'),
    breast: () => radio('side', 'fSide', ['left', 'right', 'both'], e ? e.side : lastSide() || 'left') + num('min', 'fMin', e?.min, 1, 1, 180) + start,
    bottle: () => num('ml', 'fMl', e ? e.ml : lastMl, 5, 5, 400) + start,
    solid: () => `<label for="note">${t('fNote')}<input id="note" name="note" maxlength="120" value="${esc(e?.note)}"></label>` + start,
    diaper: () => radio('what', 'diaper', ['wet', 'dirty', 'wetdirty'], e ? e.wet && e.dirty ? 'wetdirty' : e.dirty ? 'dirty' : 'wet' : 'wet') + start,
    temp: () => num('value', 'fTemp', e?.value, .1, 34, 43, 1) + start, weight: () => num('value', 'fKg', e?.value, .01, .5, 30, 1) + start,
    med: () => `<label for="note">${t('fMed')}<input id="note" name="note" maxlength="120" required value="${esc(e?.note)}"></label>` + start,
    baby: () => babyFields({ name: '', birth: '', due: '' }),
  };
  const D = $('#dlg'); D.innerHTML = `<form id="ef" novalidate><h2 style="margin:0">${t(T === 'baby' ? 'startOwn' : T)}</h2>${F[T]()}${T === 'baby' ? '' : '<p class="bad" id="err" role="alert"></p>'}<div class="row sp"><span>${e ? `<button type="button" class="txt bad" data-do="del">${t('del')}</button>` : ''}</span><span class="row"><button type="button" data-do="close">${t('cancel')}</button>${T === 'other' ? '' : `<button class="pri">${t(T === 'baby' ? 'start' : 'save')}</button>`}</span></div></form>`;
  if (vals) for (const [k, v] of Object.entries(vals)) { const r = D.querySelector(`[type=radio][name="${k}"][value="${v}"]`), i = D.querySelector(`[name="${k}"]:not([type=radio])`); if (r) r.checked = true; else if (i) i.value = v; }
  if (!D.open) D.showModal();
}
function readBaby(f) {
  const birth = f.get('birth'), due = f.get('due');
  if (!birth || L.parseDate(birth) > Date.now()) return null;
  return { baby: { name: f.get('name').trim(), birth, due }, country: f.get('country') };
}
function submitForm() {
  const f = new FormData($('#ef')), T = form.type, err = k => { $('#err').textContent = t(k); };
  if (T === 'baby') { const b = readBaby(f); if (!b) return err('errDate'); navigator.storage?.persist?.().catch(() => { }); S = { v: 1, demo: false, lang: S.lang, look: S.look, vacc: {}, events: [], ...b }; viewDay = 0; save(); $('#dlg').close(); location.hash = 'danas'; return render(); }
  const old = S.events.find(x => x.id === form.id), at = k => f.get(k) ? +new Date(f.get(k)) : null;
  // Polje ima tačnost od minuta: nepromenjeno vreme zadržava originalni trenutak.
  const keep = (k, v) => old && v != null && local(old[k]) === f.get(k) ? old[k] : v;
  const bad = [...$('#ef').querySelectorAll('input[type=number]')].some(i => !i.validity.valid && !i.validity.stepMismatch) || (T === 'med' && !f.get('note').trim());
  if (bad) return err('errVal');
  const n = k => f.get(k) ? +f.get(k) : null, start = keep('start', at('start')) ?? (T === 'sleep' ? NaN : clock());
  const x = { ...(old ? { id: old.id } : {}), start, ...({
    sleep: () => ({ type: 'sleep', end: keep('end', at('end')) }), breast: () => ({ type: 'feed', mode: 'breast', side: f.get('side'), min: n('min') }), bottle: () => ({ type: 'feed', mode: 'bottle', ml: n('ml') }), solid: () => ({ type: 'feed', mode: 'solid', note: f.get('note').trim() }),
    diaper: () => ({ type: 'diaper', wet: f.get('what') !== 'dirty', dirty: f.get('what') !== 'wet' }), temp: () => ({ type: 'temp', value: n('value') }), weight: () => ({ type: 'weight', value: n('value') }), med: () => ({ type: 'med', note: f.get('note').trim() }),
  })[T]() };
  const e = put(x); if (e) err(e); else $('#dlg').close();
}

// ---------- Zvuk ----------
// Pravi WAV u <audio>: za razliku od Web Audio, iPhone ga pušta i kad je telefon na nečujno.
const noise = { k: null, url: {} };
function wav(k) {
  const R = 22050, N = R * 20, X = R / 2, T = N + X, x = new Float32Array(T), PI2 = Math.PI * 2;
  let lo = 0, a = 0, b = 0, c = 0;
  for (let i = 0; i < T; i++) {
    const w = Math.random() * 2 - 1, s = i / R;
    lo += .06 * (w - lo); a += .75 * (w - a); b += .3 * (w - b); c += .22 * (b - c);
    x[i] = k === 'dryer' ? lo * 1.6 + b * .55 + .05 * Math.sin(PI2 * 240 * s) + .035 * Math.sin(PI2 * 720 * s)
      : k === 'rain' ? a * .5 + lo * .6
      : (a - c) * (.3 + .7 * Math.sin(Math.PI * 11 * s / 20) ** 2);
  }
  for (let i = 0; i < X; i++) { const p = i / X; x[i] = x[i] * Math.sqrt(p) + x[N + i] * Math.sqrt(1 - p); }
  let e = 0; for (let i = 0; i < N; i++) e += x[i] * x[i];
  const g = .17 / Math.sqrt(e / N), v = new DataView(new ArrayBuffer(44 + N * 2)), str = (o, q) => [...q].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + N * 2, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, R, true); v.setUint32(28, R * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, N * 2, true);
  for (let i = 0; i < N; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i] * g)) * 32767, true);
  return URL.createObjectURL(new Blob([v], { type: 'audio/wav' }));
}
const noiseUi = () => document.querySelectorAll('[data-noise]').forEach(x => x.setAttribute('aria-pressed', x.dataset.noise === noise.k));
function stopNoise() { noise.k = null; noise.el?.pause(); noiseUi(); }
function play(k) {
  if (noise.k === k) return stopNoise();
  if (!noise.el) {
    noise.el = new Audio(); noise.el.loop = true;
    noise.el.addEventListener('timeupdate', () => { if (noise.k && Date.now() > noise.end) stopNoise(); });
    noise.el.addEventListener('pause', () => { if (noise.k && noise.el.paused) stopNoise(); });
  }
  noise.el.src = noise.url[k] ||= wav(k); noise.k = k; noise.end = Date.now() + 30 * MIN; noiseUi();
  noise.el.play().catch(e => { if (e.name !== 'AbortError' && noise.k === k) { stopNoise(); toast(t('noiseBad')); } });
  if (navigator.mediaSession && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: t('n_' + k), artist: 'Pajki' });
}

// ---------- Crtanje ----------
const VIEW = { danas: today, ritam: rhythm, zdravlje: health, predaja: handoverV, profil: profile };
const tab = () => { const h = location.hash.slice(1); return TABS.some(x => x[0] === h) ? h : 'danas'; };
function render() {
  t = make(S.lang); document.documentElement.lang = { cyr: 'sr-Cyrl', sr: 'sr-Latn' }[S.lang] || S.lang;
  const T = gran ? 'danas' : tab(), q = $('#quick')?.value; body.classList.toggle('gran', gran);
  $('#demo').innerHTML = S.demo ? `<div><span>${t('demoBar')}</span><label for="clk"${T === 'danas' ? '' : ' hidden'}>${t('demoClock')} <output id="clko">${hm(clock())}</output><input id="clk" type="range" min="390" max="1380" step="5" value="${demoMin}"></label><button data-do="own">${t('startOwn')}</button></div>` : canStore ? '' : `<div>${t('noStore')}</div>`;
  $('#top').innerHTML = `<b>${S.lang === 'cyr' ? 'Пајки' : 'Pajki'}</b><select id="lang" aria-label="${t('pLang')}">${opts(LANGS, S.lang)}</select>`;
  $('#main').innerHTML = VIEW[T]();
  $('#nav').innerHTML = TABS.map(([id, k, d]) => `<a href="#${id}"${id === T ? ' aria-current="page"' : ''}>${ic(d)}${t(k)}</a>`).join('');
  hero(); kgChart(); if (q && $('#quick')) $('#quick').value = q;
}
async function copy(s) { try { await navigator.clipboard.writeText(s); toast(t('copied')); } catch { toast(t('copyFail')); return false; } return true; }
const DO = {
  sleep: toggleSleep, close: () => $('#dlg').close(), gran: () => { gran = true; render(); scrollTo(0, 0); }, granoff: () => { gran = false; render(); },
  own: () => openForm('baby'), copymsg: () => copy($('#msg').textContent),
  backup: async () => { const s = JSON.stringify(S); if (!await copy(s)) { $('#restore').value = s; $('#restore').select(); } },
  del: () => { const b = S.events.slice(); S.events = b.filter(x => x.id !== form.id); save(); $('#dlg').close(); render(); toast(t('deleted'), b); },
  demo: b => { if (b.dataset.sure) { const l = S.lang, c = S.country; S = { ...L.demo(+new Date().setHours(0, demoMin, 0, 0)), lang: l, country: c, look: S.look }; save(); location.hash = 'danas'; render(); } else { b.dataset.sure = 1; b.textContent = t('sure'); } },
};
document.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.do) DO[d.do](b); else if (d.add) openForm(d.add); else if (d.edit) openForm(null, S.events.find(e => e.id === d.edit));
  else if (d.day) { viewDay = Math.max(0, viewDay + +d.day); $('#log').innerHTML = logHtml(); }
  else if (d.noise) play(d.noise);
  else if (d.hand) { hand = d.hand; render(); }
  else if (d.look) { S.look = d.look; save(); if (tab() === 'danas') hero(); else location.hash = 'danas'; }
});
document.addEventListener('submit', ev => {
  ev.preventDefault(); const id = ev.target.id;
  if (id === 'ef') submitForm();
  if (id === 'qf') { const i = $('#quick'), p = L.parseQuick(i.value, clock()); let err = 'quickBad'; if (p) { const v = i.value; i.value = ''; err = p.type === 'wake' ? wake(p.start) : put(p); if (err) $('#quick').value = v; } if (err) { $('#qh').textContent = t(err); $('#qh').className = 'bad'; } }
  if (id === 'pf') { const b = readBaby(new FormData(ev.target)); if (!b) return $('#err').textContent = t('errDate'); Object.assign(S, b); save(); render(); toast(t('saved', { x: who() })); }
  if (id === 'rf') { let d = null; try { d = valid(JSON.parse($('#restore').value)); } catch { } if (!d) return toast(t('restoreBad')); S = d; save(); render(); toast(t('restored')); }
});
document.addEventListener('input', ev => {
  if (ev.target.id !== 'clk') return;
  demoMin = +ev.target.value; S.events = L.demo(clock()).events; $('#clko').textContent = hm(clock());
  if (tab() === 'danas' || gran) { $('#main').innerHTML = today(); hero(); } else { $('#main').innerHTML = VIEW[tab()](); kgChart(); }
});
document.addEventListener('change', ev => {
  if (ev.target.id === 'lang') { S.lang = ev.target.value; save(); render(); }
  if (ev.target.dataset.vac) { const id = ev.target.id; S.vacc[`${S.country}-${ev.target.dataset.vac}`] = ev.target.checked; save(); render(); $('#' + id).focus(); }
});
const tip = ev => { const x = ev.target.closest?.('[data-tip]'); let e = $('#tip'); if (!x) return e?.remove(); if (!e) { e = document.createElement('div'); e.id = 'tip'; body.append(e); } e.textContent = x.dataset.tip; const r = x.getBoundingClientRect(), w = e.offsetWidth / 2 + 8; e.style.left = Math.min(innerWidth - w, Math.max(w, r.left + r.width / 2)) + 'px'; e.style.top = r.top + 'px'; };
document.addEventListener('pointerover', tip); document.addEventListener('focusin', tip); addEventListener('scroll', () => $('#tip')?.remove(), { passive: true });
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
addEventListener('storage', e => { if (e.key === KEY) { S = load(); render(); } });
const resizer = new ResizeObserver(kgChart); resizer.observe($('#main'));
setInterval(hero, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) hero(); });

// Nova verzija ne sme da obriše započet unos.
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ q: $('#quick')?.value || '', gran, form: $('#dlg').open && form ? { ...form, vals: Object.fromEntries(new FormData($('#ef'))) } : null }));
const boot = d => { gran = !!d?.gran; render(); if (d?.q && $('#quick')) $('#quick').value = d.q; if (d?.form) openForm(d.form.type, S.events.find(e => e.id === d.form.id), d.form.vals); };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
if (window.top === window && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.append(l);
  const a = document.createElement('link'); a.rel = 'apple-touch-icon'; a.href = 'icon-180.png'; document.head.append(a);
  navigator.serviceWorker.register('sw.js').catch(() => { });
}
