// Drugi izgled glavnog ekrana: ceo dan kao krug od 6 do 6.
// Podne je gore, a ponoć dole, kao put sunca. Pozadina je boja neba u tom trenutku.
import { sky } from './window.js';
const DAY = 864e5, C = 200, R = 150;
const lum = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
// Nebo prati doba dana: jutro, dan, sumrak, noć.
const TOD = [[5, 0], [8, .2], [16, .65], [18.5, .88], [20, 1], [22, 1.4]];
function tod(now) { const d = new Date(now), h = d.getHours() + d.getMinutes() / 60; if (h < 5) return 1.4; let i = TOD.findIndex(x => x[0] >= h); if (i < 0) return 1.4; if (!i) return 0; const [a, b] = [TOD[i - 1], TOD[i]]; return a[1] + (b[1] - a[1]) * (h - a[0]) / (b[0] - a[0]); }
export function dial({ now, a, sleeps, feeds, plan, win, night, big, small, label }) {
  const bg = night ? '#141d4a' : sky(tod(now))[0], dark = lum(bg) < .28, ink = dark ? '#fff6dd' : '#17332c', sl = dark ? '#b9c8ff' : '#26356f', end = a + DAY;
  const f = t => Math.min(1, Math.max(0, (t - a) / DAY));
  const pt = (fr, r = R) => { const th = (fr - .25) * 2 * Math.PI; return [(C + r * Math.sin(th)).toFixed(1), (C - r * Math.cos(th)).toFixed(1)]; };
  const arc = (t1, t2, w, col, dash = '') => {
    const f1 = f(t1), f2 = Math.min(f(t2), f1 + .999); if (f2 - f1 < .0015) return '';
    return `<path d="M${pt(f1).join(' ')}A${R} ${R} 0 ${f2 - f1 > .5 ? 1 : 0} 1 ${pt(f2).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}"${dash}/>`;
  };
  const [nx, ny] = pt(f(now));
  const svg = `<svg class="win dial" viewBox="0 0 400 400" role="img" aria-label="${label}" fill="${ink}">
<circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="${ink}" stroke-width="26" opacity=".14"/>
${plan.map(x => arc(Math.max(x.at, now), x.night ? end : x.at + x.len, 26, sl, ' stroke-dasharray="3 5"')).join('')}
${sleeps.map(x => arc(x[0], x[1], 26, sl)).join('')}
${win ? arc(win[0] - 12e4, win[1] + 12e4, 34, ink) + arc(win[0], win[1], 28, '#ffd23f') : ''}
${feeds.map(t => { const [x, y] = pt(f(t), 126); return `<circle cx="${x}" cy="${y}" r="3.500" opacity=".75"/>`; }).join('')}
${['06', '12', '18', '00'].map((h, i) => { const [x, y] = pt(i / 4, 180); return `<text x="${x}" y="${+y + 5}" text-anchor="middle" font-size="14" opacity=".75">${h}</text>`; }).join('')}
<circle cx="${nx}" cy="${ny}" r="15" fill="${night ? '#fff4cf' : '#ffe066'}" stroke="${ink}" stroke-width="3"/>
<text x="${C}" y="${small ? C + 4 : C + 15}" text-anchor="middle" font-size="${big.length > 7 ? 32 : 46}" font-weight="800" letter-spacing="-1">${big}</text>
<text x="${C}" y="${C + 34}" text-anchor="middle" font-size="17" opacity=".85">${small}</text></svg>`;
  return { svg, bg, ink };
}
