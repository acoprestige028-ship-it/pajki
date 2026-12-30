// Prozor na žutoj fasadi: sunce prelazi nebo dok traje budnost, a heklane zavese se navlače pred san.
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
const SKY = [[0, '#ffd9a8', '#fff0cf'], [.2, '#6fbce8', '#d3eefa'], [.65, '#5aaee2', '#cfeaf6'], [.88, '#ef9a6a', '#ffd58f'], [1, '#7a4f86', '#f0946c'], [1.4, '#2b2f66', '#8c5a86']];
export function sky(p) { let i = SKY.findIndex(s => s[0] >= p); if (i < 0) i = SKY.length - 1; if (!i) i = 1; const a = SKY[i - 1], b = SKY[i], t = Math.min(1, Math.max(0, (p - a[0]) / (b[0] - a[0]))); return [mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
const lace = () => { let holes = ''; for (let r = 0; r < 10; r++) for (let c = 0; c < 4; c++) holes += `<circle cx="${16 + c * 32 + (r % 2) * 16}" cy="${70 + r * 27}" r="${r % 3 ? 4 : 6}"/>`;
  let edge = 'M0 30H132V320'; for (let x = 132; x > 0; x -= 22) edge += `a11 11 0 0 1 -22 0`; return `<path d="${edge}Z" fill="var(--trim)" opacity=".93"/><g fill="#7b8f9c" opacity=".38">${holes}</g><path d="M34 30V318M68 30V318M102 30V318" stroke="#7b8f9c" stroke-width="5" opacity=".14"/>`; };
const pot = (x, s, seed) => { let f = ''; const pts = [[-22, -34], [0, -46], [21, -36], [-11, -24], [13, -22], [-31, -18], [31, -17]];
  pts.forEach(([a, b], i) => f += `<ellipse cx="${a * 1.05}" cy="${b + 12}" rx="13" ry="10" fill="${i % 2 ? '#2f7d4a' : '#256a3d'}"/>`);
  pts.slice(0, 5).forEach(([a, b], i) => { const c = (i + seed) % 3 ? '#d4304a' : '#ee5a6c'; f += `<g fill="${c}"><circle cx="${a - 5}" cy="${b}" r="6.5"/><circle cx="${a + 5}" cy="${b - 1}" r="6.5"/><circle cx="${a}" cy="${b - 7}" r="6.5"/></g><circle cx="${a - 1}" cy="${b - 5}" r="2" fill="#ffc2c5"/>`; });
  return `<g transform="translate(${x} 352) scale(${s})">${f}<path d="M-23 -12H23L17 24H-17Z" fill="#b9603a"/><path d="M8 -12H23L17 24H5Z" fill="#96482a"/><rect x="-27" y="-17" width="54" height="10" rx="2" fill="#cc7048"/></g>`; };
const shutter = x => `<g transform="translate(${x} 0)"><rect x="6" y="92" width="72" height="252" fill="var(--shade)"/><rect y="86" width="72" height="252" rx="2" fill="var(--shut)"/>${[98, 218].map(y => `<rect x="9" y="${y}" width="54" height="108" fill="var(--slat)"/>` + Array.from({ length: 8 }, (_, i) => `<path d="M11 ${y + 10 + i * 13}H61" stroke="var(--shut)" stroke-width="6"/>`).join('')).join('')}</g>`;
export function draw(p, night, label) {
  const [a, b] = night ? ['#141d4a', '#3d4a86'] : sky(p), q = Math.min(1, Math.max(0, p)), th = Math.PI * (1 - q), sx = 250 + Math.cos(th) * 112, sy = 262 - Math.sin(th) * 168;
  const close = night ? 0.62 : Math.min(1, Math.max(0, (p - .45) / .6)) * .72, dx = close * 82, dark = night ? .62 : Math.max(0, Math.min(.5, (p - .8) * 1.1));
  const hill = (c, t) => mix(c, '#1a2350', t), stars = night ? [[150, 90], [178, 140], [228, 70], [262, 118], [318, 88], [340, 150], [205, 185], [300, 190], [240, 160]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.8 : 2.8}" fill="#fff4cf"/>`).join('') : '';
  return `<svg class="win" viewBox="0 0 500 400" role="img" aria-label="${label}"><defs><clipPath id="o"><path d="M124 330V104Q250 10 376 104V330Z"/></clipPath><linearGradient id="s" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
${shutter(22)}${shutter(406)}
<path d="M104 344V96Q250 -20 396 96V344Z" fill="var(--shade)" transform="translate(7 7)"/><path d="M104 344V96Q250 -20 396 96V344Z" fill="var(--trim)"/>
<g clip-path="url(#o)"><rect x="120" width="260" height="340" fill="url(#s)"/>${stars}
${night ? `<path d="M300 78a34 34 0 1 0 30 50a28 28 0 1 1 -30 -50Z" fill="#ffeeb8"/>` : `<circle cx="${sx}" cy="${sy}" r="44" fill="#fff3b0" opacity=".3"/><circle cx="${sx}" cy="${sy}" r="27" fill="${p > .85 ? '#ffc46b' : '#ffe066'}"/>`}
<path d="M110 262Q170 206 232 248T390 226V340H110Z" fill="${hill('#8cc3a0', dark)}"/><path d="M110 290Q200 240 280 280T390 268V340H110Z" fill="${hill('#4f9b69', dark)}"/>
<g><path d="M286 270V236l14 -24 14 24v34Z" fill="${hill('#fff4e0', dark)}"/><path d="M283 238l17 -32 17 32Z" fill="${hill('#b4472f', dark)}"/><path d="M314 276v-22h36v22Z" fill="${hill('#fbe3c2', dark)}"/><path d="M308 256l12 -17h26l10 17Z" fill="${hill('#c4573a', dark)}"/><rect x="296" y="244" width="8" height="12" fill="${night ? '#ffd45e' : '#5b4a48'}"/><rect x="328" y="260" width="8" height="9" fill="${night ? '#ffd45e' : '#5b4a48'}"/></g>
<path d="M110 316Q210 276 390 312V340H110Z" fill="${hill('#2f7d4a', dark)}"/>
<path d="M250 0V340M110 128H390" stroke="var(--trim)" stroke-width="9"/>
<g id="cl" style="transform:translateX(${dx - 70}px)"><g transform="translate(118 0)">${lace()}</g></g><g id="cr" style="transform:translateX(${70 - dx}px)"><g transform="translate(250 0)">${lace()}</g></g>
<path d="M124 330V104Q250 10 376 104V122Q250 30 138 118V330Z" fill="#17332c" opacity=".16"/></g>
<rect x="84" y="350" width="336" height="14" fill="var(--shade)"/><rect x="80" y="338" width="340" height="16" rx="2" fill="var(--trim)"/>
${pot(140, 1, 0)}${pot(362, 1.05, 1)}</svg>`;
}
