// Dve „pop-up“ pozvánky z vystrihovaného papiera s 3D hĺbkou:
//  • Altánok  – ružovo-zlatá záhrada s altánkom; karta sa rozloží, kamera prejde vrstvami a vysunie sa pozvánka.
//  • Slávnosť – strieborno-biela záhradná oslava so stanom; vrstvy sa vysunú ako papierové divadlo,
//               rozsvietia sa lampáše, odhrnú sa závesy stanu a kamera vojde dnu.
// Všetky ilustrácie sú vlastné vektory (žiadne cudzie obrázky).
import { model, rsvpFields, photo, runtime, esc, br, para, pad, splitTitle, cap, plural, rng, MON } from './common.js';

const P = 900; // perspektíva v px

// ---------------------------------------------------------------- spoločné kresliace pomôcky
const f1 = (n) => +n.toFixed(1);
function leaf(x, y, a, L, W, fill, stroke = 'none', sw = 0.8) {
  const c = Math.cos(a), s = Math.sin(a);
  const p = (u, v) => `${f1(x + u * c - v * s)} ${f1(y + u * s + v * c)}`;
  return `<path d="M${p(0, 0)} C${p(L * 0.3, -W)} ${p(L * 0.75, -W * 0.8)} ${p(L, 0)} C${p(L * 0.75, W * 0.8)} ${p(L * 0.3, W)} ${p(0, 0)}Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
}
function rose(x, y, r, c, dark) {
  return `<g><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}"/><path d="M${f1(x - r * 0.55)} ${f1(y + r * 0.1)} C${f1(x - r * 0.5)} ${f1(y - r * 0.6)} ${f1(x + r * 0.6)} ${f1(y - r * 0.55)} ${f1(x + r * 0.5)} ${f1(y + r * 0.15)} M${f1(x - r * 0.25)} ${f1(y + r * 0.05)} C${f1(x - r * 0.2)} ${f1(y - r * 0.3)} ${f1(x + r * 0.3)} ${f1(y - r * 0.25)} ${f1(x + r * 0.2)} ${f1(y + r * 0.1)}" fill="none" stroke="${dark}" stroke-width="${f1(Math.max(0.5, r * 0.16))}" stroke-linecap="round"/></g>`;
}
const ROSES = [['#f2b7c2', '#d27d92'], ['#fbf4ef', '#d9c4bc'], ['#e05a74', '#a8324c'], ['#f6d3d8', '#d896a4']];
function roseVine(r, x1, y1, x2, y2, n, size = 4.2) {
  let s = '';
  for (let i = 0; i <= n; i++) {
    const t = i / n, x = x1 + (x2 - x1) * t + (r() - 0.5) * 6, y = y1 + (y2 - y1) * t + (r() - 0.5) * 4;
    s += leaf(x, y, r() * 6.28, size * 1.6, size * 0.6, r() > 0.5 ? '#4f7d5c' : '#6f9a76');
    const [c, d] = ROSES[Math.floor(r() * ROSES.length)];
    if (r() > 0.25) s += rose(x + (r() - 0.5) * 4, y, size * (0.8 + r() * 0.5), c, d);
  }
  return s;
}
const svg = (inner, vb = '0 0 300 400', cls = '') => `<svg class="${cls}" viewBox="${vb}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${inner}</svg>`;

// ---------------------------------------------------------------- ALTÁNOK
function goldDefs(id) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b48a3b"/><stop offset=".45" stop-color="#f1d892"/><stop offset=".7" stop-color="#c39a48"/><stop offset="1" stop-color="#e6c878"/></linearGradient>`;
}
function goldBranch(r, x, y, len, dir, gold) {
  // visiaca zlatá vetvička z línií
  let d = `M${x} ${y}`, s = '', px = x, py = y;
  const pts = [];
  for (let i = 1; i <= 6; i++) {
    const t = i / 6, nx = x + dir * len * 0.35 * Math.sin(t * 1.7), ny = y + len * t;
    d += ` Q${f1((px + nx) / 2 + dir * 6)} ${f1((py + ny) / 2)} ${f1(nx)} ${f1(ny)}`;
    pts.push([nx, ny]); px = nx; py = ny;
  }
  s += `<path d="${d}" fill="none" stroke="${gold}" stroke-width="1"/>`;
  pts.forEach(([lx, ly], i) => {
    s += leaf(lx, ly, (i % 2 ? 0.6 : 2.5) + (r() - 0.5) * 0.5, 13 - i, 4.5 - i * 0.4, 'none', gold, 0.8);
    if (i % 2 === 0) for (let k = 0; k < 5; k++) s += `<circle cx="${f1(lx + dir * (4 + k * 1.2))}" cy="${f1(ly + 4 + k * 3)}" r="${f1(1.8 - k * 0.25)}" fill="none" stroke="${gold}" stroke-width=".6"/>`;
  });
  return s;
}
function altBack() {
  const r = rng(3);
  let s = `<defs>${goldDefs('ag0')}<linearGradient id="ab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7e8e3"/><stop offset=".6" stop-color="#f1dbd4"/><stop offset="1" stop-color="#e9cbc3"/></linearGradient></defs>`;
  s += `<rect width="300" height="400" rx="2" fill="url(#ab)"/>`;
  // hmla a stromy v diaľke
  s += `<path d="M0 300 C20 270 40 285 55 262 C70 245 85 270 100 255 C120 236 140 262 160 250 C180 238 200 262 220 248 C240 236 260 258 280 246 L300 250 V400 H0Z" fill="#e2dbdd" opacity=".85"/>`;
  s += `<path d="M0 318 C30 300 60 312 90 300 C130 286 170 310 210 296 C250 284 280 300 300 296 V400 H0Z" fill="#ead9d6"/>`;
  // ružové a sivé lístie (pozadie)
  for (let i = 0; i < 26; i++) {
    const left = i < 13, x = left ? 8 + r() * 70 : 222 + r() * 70, y = 20 + r() * 230;
    s += leaf(x, y, r() * 6.28, 10 + r() * 8, 3 + r() * 2, ['#e5bdb8', '#d8d3d7', '#f0cfca', '#cfc8cc'][i % 4]);
  }
  s += goldBranch(r, 40, 0, 110, 1, 'url(#ag0)') + goldBranch(r, 70, 0, 80, 1, 'url(#ag0)') + goldBranch(r, 262, 0, 120, -1, 'url(#ag0)') + goldBranch(r, 230, 0, 70, -1, 'url(#ag0)');
  // vtáčiky a zlaté bodky
  s += `<path d="M236 168 q6 -6 12 0 q-6 -2 -12 0 M248 168 q4 -3 8 -2" fill="none" stroke="#b9b9c0" stroke-width="1.4" stroke-linecap="round"/><path d="M64 128 q5 -5 10 0 q-5 -2 -10 0" fill="none" stroke="#c7a35a" stroke-width="1.2"/>`;
  for (let i = 0; i < 60; i++) s += `<circle cx="${f1(r() * 300)}" cy="${f1(r() * 250)}" r="${f1(0.5 + r() * 0.9)}" fill="#d0ab5e" opacity="${f1(0.4 + r() * 0.5)}"/>`;
  return svg(s);
}
function altCouple() {
  const s = `<defs><linearGradient id="acg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e4e4e9"/><stop offset=".5" stop-color="#b3b3bb"/><stop offset="1" stop-color="#d4d4da"/></linearGradient>
<pattern id="acp" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".55" fill="#fff" opacity=".8"/><circle cx="3.5" cy="3.2" r=".4" fill="#fff" opacity=".6"/></pattern></defs>
<g fill="url(#acg)">
<circle cx="128" cy="296" r="7.5"/><circle cx="121.5" cy="293" r="4.5"/><rect x="125" y="301" width="5" height="9"/>
<path d="M122 308 C119 312 118 319 120 327 L118 345 C112 366 104 383 94 398 L154 398 C149 380 143 362 138 345 L136 327 C137 318 135 311 132 308Z"/>
<path d="M133 318 C140 324 146 328 151 330 L150 334 C143 332 137 328 132 324Z"/>
<circle cx="167" cy="295" r="8"/><rect x="163.5" y="301" width="6" height="9"/>
<path d="M156 310 C152 312 151 320 152 330 L154 360 L156 398 L164 398 L166 366 L168 398 L176 398 L178 360 L180 330 C181 320 180 312 176 310Z"/>
<path d="M157 318 C152 324 150 328 147 331 L150 334 C154 330 158 326 161 322Z"/>
</g><g fill="url(#acp)"><path d="M122 308 C119 312 118 319 120 327 L118 345 C112 366 104 383 94 398 L154 398 C149 380 143 362 138 345 L136 327 C137 318 135 311 132 308Z"/><path d="M156 310 C152 312 151 320 152 330 L154 360 L156 398 L164 398 L166 366 L168 398 L176 398 L178 360 L180 330 C181 320 180 312 176 310Z"/></g>`;
  return svg(s);
}
function altGazebo() {
  const r = rng(8);
  let s = `<defs>${goldDefs('ag1')}<linearGradient id="acol" x1="0" x2="1"><stop offset="0" stop-color="#f4f2ef"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#e7e3e0"/></linearGradient></defs>`;
  // kupola
  s += `<path d="M68 200 C66 130 110 92 150 88 C190 92 234 130 232 200Z" fill="#fff" opacity=".78"/>`;
  for (let k = -3; k <= 3; k++) s += `<path d="M${150 + k * 24} 200 C${150 + k * 22} 150 ${150 + k * 8} 106 150 90" fill="none" stroke="url(#ag1)" stroke-width="2.4"/>`;
  s += `<path d="M68 200 C66 130 110 92 150 88 C190 92 234 130 232 200" fill="none" stroke="url(#ag1)" stroke-width="3.6"/>`;
  s += `<path d="M150 90 C142 78 146 66 156 68 C164 70 160 80 152 78" fill="none" stroke="url(#ag1)" stroke-width="2.6"/><circle cx="150" cy="86" r="3.2" fill="url(#ag1)"/>`;
  for (let k = 0; k < 7; k++) { const cx = 78 + k * 24; s += `<path d="M${cx} 196 a5 5 0 1 1 6 -4 a3 3 0 1 1 -4 2" fill="none" stroke="url(#ag1)" stroke-width="1.6"/>`; }
  s += `<path d="M150 150 c-6 -8 -18 -2 -12 8 l12 12 l12 -12 c6 -10 -6 -16 -12 -8z" fill="#c5c5cc"/>`;
  // kladie
  s += `<rect x="62" y="198" width="176" height="14" fill="url(#ag1)"/><rect x="66" y="212" width="168" height="6" fill="#fff"/>`;
  // stĺpy
  for (const x of [76, 206]) {
    s += `<rect x="${x}" y="218" width="18" height="160" fill="url(#acol)"/>`;
    for (let k = 1; k < 5; k++) s += `<line x1="${x + k * 3.6}" y1="224" x2="${x + k * 3.6}" y2="372" stroke="#d9d4cf" stroke-width=".8"/>`;
    s += `<rect x="${x - 3}" y="218" width="24" height="6" fill="#fff" stroke="url(#ag1)" stroke-width="1.2"/><rect x="${x - 3}" y="372" width="24" height="7" fill="#fff" stroke="url(#ag1)" stroke-width="1.2"/>`;
    s += roseVine(r, x + 9, 372, x + 9, 225, 9, 4);
  }
  s += roseVine(r, 72, 196, 112, 120, 6, 3.6) + roseVine(r, 228, 196, 188, 120, 6, 3.6);
  // schody
  s += `<rect x="58" y="379" width="184" height="9" fill="#fff" stroke="url(#ag1)" stroke-width="1"/><rect x="48" y="388" width="204" height="12" fill="#fbf8f6" stroke="url(#ag1)" stroke-width="1"/>`;
  return svg(s);
}
function baluster(x, y, h) {
  return `<path d="M${x - 2.5} ${y} h5 c0 4 -2.5 6 -2.5 9 c0 4 3.5 ${h * 0.25} 3.5 ${h * 0.45} c0 ${h * 0.2} -3 ${h * 0.25} -3 ${h * 0.4} h-1 c0 -${h * 0.15} -3 -${h * 0.2} -3 -${h * 0.4} c0 -${h * 0.2} 3.5 -${h * 0.25} 3.5 -${h * 0.45} c0 -3 -2.5 -5 -2.5 -9z" fill="#fff" stroke="#d8cfcb" stroke-width=".6"/>`;
}
function altRail() {
  const r = rng(12);
  let s = `<defs>${goldDefs('ag2')}</defs>`;
  for (let x = 58; x <= 242; x += 11) s += baluster(x, 340, 36);
  s += `<rect x="40" y="332" width="220" height="9" rx="1" fill="#fff" stroke="#e0d6d2"/><rect x="40" y="376" width="220" height="10" fill="#fff" stroke="#e0d6d2"/><line x1="40" y1="333" x2="260" y2="333" stroke="url(#ag2)" stroke-width="1.4"/>`;
  for (const x of [34, 248]) {
    s += `<rect x="${x}" y="300" width="18" height="90" fill="#fff" stroke="#e0d6d2"/>`;
    for (let k = 0; k < 4; k++) s += `<line x1="${x}" y1="${306 + k * 5}" x2="${x + 18}" y2="${306 + k * 5}" stroke="url(#ag2)" stroke-width="1.2"/>`;
    s += `<rect x="${x - 3}" y="296" width="24" height="5" fill="url(#ag2)"/>`;
  }
  s += roseVine(r, 120, 334, 180, 334, 6, 4.6);
  return svg(s);
}
function urn(x, flip, r) {
  let s = `<rect x="${x}" y="312" width="46" height="88" fill="#fbf9f8" stroke="url(#ag3)" stroke-width="1.6"/>`;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) s += `<path d="M${x + 7 + i * 11} ${322 + j * 11} l4 4 l-4 4 l-4 -4z" fill="none" stroke="#cfc8c6" stroke-width=".8"/>`;
  s += `<path d="M${x + 6} 300 h34 v12 h-34z" fill="#fff" stroke="url(#ag3)" stroke-width="1.2"/>`;
  s += `<path d="M${x + 4} 262 h38 c0 18 -8 26 -14 30 v8 h-10 v-8 c-6 -4 -14 -12 -14 -30z" fill="#c9c9cf"/><path d="M${x + 4} 262 h38" stroke="#9e9ea6" stroke-width="2"/>`;
  for (let i = 0; i < 9; i++) {
    const [c, d] = ROSES[Math.floor(r() * ROSES.length)];
    const ax = x + 8 + r() * 30, ay = 238 + r() * 22;
    s += leaf(ax, ay, r() * 6.28, 9, 3.4, '#5b8766') + rose(ax, ay, 5 + r() * 2.5, c, d);
  }
  return s;
}
function altUrns() {
  const r = rng(21);
  return svg(`<defs>${goldDefs('ag3')}</defs>${urn(6, 0, r)}${urn(248, 1, r)}`);
}
function altFront() {
  const r = rng(30);
  let s = `<defs>${goldDefs('ag4')}</defs>`;
  for (const [x, dir] of [[4, 1], [296, -1]]) {
    // spodná trsovitá vetvička z bieleho a zlatého papiera
    for (let i = 0; i < 8; i++) {
      const a = dir > 0 ? -1.45 + i * 0.16 : -Math.PI + 1.45 - i * 0.16;
      s += leaf(x + dir * 2, 398, a, 34 - Math.abs(i - 3.5) * 3, 6.5, i % 3 === 0 ? 'url(#ag4)' : i % 2 ? '#fff' : '#f3d9d4', '#e2c9c3', 0.6);
    }
    s += roseVine(r, x + dir * 10, 392, x + dir * 22, 372, 3, 4.4);
  }
  return svg(s);
}
function altFloor() {
  const r = rng(40);
  let s = `<defs>${goldDefs('ag5')}</defs><rect width="300" height="300" fill="#efd4cd"/>`;
  for (let i = 0; i < 10; i++) s += leaf(20 + r() * 260, 20 + r() * 260, r() * 6.28, 16, 5, 'none', 'url(#ag5)', 0.8);
  return svg(s, '0 0 300 300');
}

// ---------------------------------------------------------------- SLÁVNOSŤ
const heart = (x, y, s, fill, extra = '') => `<path d="M${f1(x)} ${f1(y + s * 0.35)} C${f1(x - s * 0.1)} ${f1(y - s * 0.05)} ${f1(x - s * 0.55)} ${f1(y - s * 0.05)} ${f1(x - s * 0.5)} ${f1(y - s * 0.38)} C${f1(x - s * 0.45)} ${f1(y - s * 0.65)} ${f1(x - s * 0.05)} ${f1(y - s * 0.6)} ${f1(x)} ${f1(y - s * 0.32)} C${f1(x + s * 0.05)} ${f1(y - s * 0.6)} ${f1(x + s * 0.45)} ${f1(y - s * 0.65)} ${f1(x + s * 0.5)} ${f1(y - s * 0.38)} C${f1(x + s * 0.55)} ${f1(y - s * 0.05)} ${f1(x + s * 0.1)} ${f1(y - s * 0.05)} ${f1(x)} ${f1(y + s * 0.35)}Z" fill="${fill}" ${extra}/>`;
function daisy(x, y, R, c = '#fff') {
  let s = '';
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28; s += `<ellipse cx="${f1(x + Math.cos(a) * R * 0.55)}" cy="${f1(y + Math.sin(a) * R * 0.55)}" rx="${f1(R * 0.45)}" ry="${f1(R * 0.18)}" transform="rotate(${f1(a * 57.3)} ${f1(x + Math.cos(a) * R * 0.55)} ${f1(y + Math.sin(a) * R * 0.55)})" fill="${c}"/>`; }
  return s + `<circle cx="${x}" cy="${y}" r="${f1(R * 0.22)}" fill="#e2c26a"/>`;
}
function jar(x, len) {
  return `<line x1="${x}" y1="0" x2="${x}" y2="${len}" stroke="#fff" stroke-width=".7" opacity=".8"/>
<circle class="glow" cx="${x}" cy="${len + 14}" r="16" fill="url(#sglow)"/>
<rect x="${x - 8}" y="${len}" width="16" height="22" rx="4" fill="#ffffff22" stroke="#fff" stroke-width="1"/><rect x="${x - 3}" y="${len + 10}" width="6" height="10" fill="#f6efe6"/><path class="flame" d="M${x} ${len + 4} c2 3 2 5 0 6 c-2 -1 -2 -3 0 -6z" fill="#ffcf6b"/>`;
}
function bunting(y0, sag, n, x1 = 0, x2 = 300) {
  let s = `<path d="M${x1} ${y0} Q150 ${y0 + sag * 2} ${x2} ${y0}" fill="none" stroke="#fff" stroke-width=".8" opacity=".9"/>`;
  for (let i = 1; i < n; i++) {
    const t = i / n, x = x1 + (x2 - x1) * t, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * y0;
    s += heart(x, y + 7, 10, '#fff', 'opacity=".92"');
  }
  return s;
}
function slBack() {
  const r = rng(5);
  let s = `<defs><linearGradient id="sb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d5dbe0"/><stop offset="1" stop-color="#c3cad1"/></linearGradient><radialGradient id="sglow"><stop offset="0" stop-color="#ffe2a6" stop-opacity=".95"/><stop offset="1" stop-color="#ffe2a6" stop-opacity="0"/></radialGradient></defs>
<rect width="300" height="400" rx="2" fill="url(#sb)"/>`;
  for (let i = 0; i < 14; i++) { const x = r() * 300, y = 60 + r() * 300, R = 8 + r() * 14; s += `<g opacity=".28">${daisy(x, y, R, '#fff')}</g>`; }
  s += `<circle cx="292" cy="250" r="32" fill="none" stroke="#c9a85e" stroke-width="1"/><circle cx="292" cy="250" r="24" fill="none" stroke="#c9a85e" stroke-width=".7" stroke-dasharray="2 3"/>`;
  s += bunting(18, 16, 12) + bunting(4, 22, 9, 60, 300);
  s += jar(46, 88) + jar(78, 120) + jar(258, 96);
  s += `<g opacity=".95">${daisy(30, 40, 14)}${daisy(52, 30, 10)}${daisy(16, 62, 8)}</g>`;
  return svg(s);
}
function slTree() {
  const r = rng(9);
  let s = `<path d="M262 400 C260 340 258 300 250 250 M254 280 C240 250 226 230 214 214 M252 260 C266 236 276 220 290 206 M250 250 C248 220 246 190 244 160" fill="none" stroke="#9c7a86" stroke-width="3.2" stroke-linecap="round"/>`;
  for (let i = 0; i < 70; i++) {
    const a = r() * 6.28, d = Math.sqrt(r()) * 62, x = 248 + Math.cos(a) * d * 1.05, y = 178 + Math.sin(a) * d * 0.9;
    s += heart(x, y, 9 + r() * 7, ['#e7a3b5', '#d9789a', '#f2c6d2', '#c95f84'][Math.floor(r() * 4)], `opacity="${f1(0.75 + r() * 0.25)}" transform="rotate(${f1((r() - 0.5) * 50)} ${f1(x)} ${f1(y)})"`);
  }
  return svg(s);
}
function slTent() {
  let s = `<defs><radialGradient id="sin" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#ffe9c4"/><stop offset=".55" stop-color="#f2c89a"/><stop offset="1" stop-color="#b98466"/></radialGradient><linearGradient id="swall" x1="0" x2="1"><stop offset="0" stop-color="#ecebee"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#e4e3e8"/></linearGradient></defs>`;
  // steny
  s += `<path d="M62 196 L238 196 L246 398 L54 398Z" fill="url(#swall)"/>`;
  for (let k = 0; k < 8; k++) s += `<line x1="${70 + k * 23}" y1="200" x2="${64 + k * 25}" y2="396" stroke="#e6e4ea" stroke-width="5"/>`;
  // vchod
  s += `<path d="M114 398 L114 238 Q150 206 186 238 L186 398Z" fill="url(#sin)"/>`;
  for (let k = 0; k < 9; k++) s += `<circle cx="${120 + k * 7.5}" cy="${236 - Math.sin((k / 8) * Math.PI) * 14}" r="1.6" fill="#fff6d8"/>`;
  // strecha so pruhmi
  s += `<path d="M150 58 C120 110 80 160 40 206 L260 206 C220 160 180 110 150 58Z" fill="#fff"/>`;
  for (let k = -3; k <= 3; k += 2) s += `<path d="M150 58 C${150 + k * 6} 110 ${150 + k * 18} 160 ${150 + k * 26} 206 L${150 + (k + 1) * 26} 206 C${150 + (k + 1) * 18} 160 ${150 + (k + 1) * 6} 110 150 58Z" fill="#eeedf2"/>`;
  // zlatý zúbkovaný lem
  let sc = '';
  for (let x = 40; x < 260; x += 10) sc += `<path d="M${x} 206 a5 5 0 0 0 10 0" fill="#fff" stroke="#c9a85e" stroke-width="1.1"/>`;
  s += sc + `<line x1="40" y1="206" x2="260" y2="206" stroke="#c9a85e" stroke-width="1.4"/>`;
  // srdiečkový balón na špici
  s += `<path d="M150 58 C146 52 154 48 150 40" fill="none" stroke="#c9a85e" stroke-width=".8"/>${heart(150, 34, 22, '#f3cdd0')}<path d="M144 28 q3 -4 7 -3" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/>`;
  return svg(s);
}
function slCurtain(side) {
  const l = side === 'l';
  const d = l ? 'M0 0 H40 C34 60 30 120 36 182 L0 182Z' : 'M40 0 H0 C6 60 10 120 4 182 L40 182Z';
  let s = `<path d="${d}" fill="#fbfaf8"/>`;
  for (let k = 1; k < 4; k++) s += `<path d="M${l ? k * 9 : 40 - k * 9} 0 C${l ? k * 8 : 40 - k * 8} 80 ${l ? k * 8.5 : 40 - k * 8.5} 130 ${l ? k * 9 : 40 - k * 9} 182" fill="none" stroke="#e7e2e6" stroke-width="2"/>`;
  s += `<path d="${l ? 'M40 0 C34 60 30 120 36 182' : 'M0 0 C6 60 10 120 4 182'}" fill="none" stroke="#e9d9de" stroke-width="2.5" stroke-dasharray="1 3"/>`;
  return `<svg viewBox="0 0 40 182" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
}
function slArch() {
  const r = rng(14);
  let s = '';
  const N = 26;
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = Math.PI * (1 - t);
    const x = 150 + Math.cos(a) * 84, y = t < 0.5 || t > 0.5 ? 300 - Math.sin(a) * 92 : 208;
    const xx = i < 3 ? 66 : i > N - 3 ? 234 : x, yy = i < 3 ? 300 + (3 - i) * 32 : i > N - 3 ? 300 + (i - N + 3) * 32 : y;
    for (let k = 0; k < 2; k++) s += leaf(xx + (r() - 0.5) * 10, yy + (r() - 0.5) * 8, r() * 6.28, 13, 4.5, r() > 0.5 ? '#3f7a62' : '#6aa08a');
    const n = 2 + Math.floor(r() * 2);
    for (let k = 0; k < n; k++) { const [c, d] = ROSES[[0, 2, 3, 0][Math.floor(r() * 4)]]; s += rose(xx + (r() - 0.5) * 14, yy + (r() - 0.5) * 12, 5 + r() * 3, c, d); }
  }
  // holubice
  const dove = (x, y, f) => `<g transform="translate(${x} ${y}) scale(${f} 1)"><path d="M0 0 C8 -4 14 -2 18 2 C24 -8 34 -14 42 -12 C34 -6 30 2 24 6 C20 10 10 12 2 8 Z" fill="#fff" stroke="#dfe3e6" stroke-width=".8"/><circle cx="17" cy="1" r=".9" fill="#555"/><path d="M19 3 l4 1 l-4 1z" fill="#e6b45c"/></g>`;
  s += dove(112, 210, 1) + dove(206, 236, -1);
  return svg(s);
}
function lantern(x, y, h, c) {
  return `<g><path d="M${x - 9} ${y + 8} h18 l-2 ${h} h-14z" fill="${c}" opacity=".9"/><rect x="${x - 6}" y="${y + 12}" width="12" height="${h - 8}" fill="#fff6e4"/><circle class="glow" cx="${x}" cy="${y + h / 2 + 6}" r="${h}" fill="url(#pglow)"/><path class="flame" d="M${x} ${y + h / 2 - 2} c3 4 3 7 0 8 c-3 -1 -3 -4 0 -8z" fill="#ffbf47"/><path d="M${x - 10} ${y + 8} L${x} ${y} L${x + 10} ${y + 8}Z" fill="${c}"/><circle cx="${x}" cy="${y - 2}" r="2.5" fill="none" stroke="${c}" stroke-width="1.4"/></g>`;
}
function slProps() {
  const r = rng(17);
  let s = `<defs><radialGradient id="pglow"><stop offset="0" stop-color="#ffd27a" stop-opacity=".8"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>`;
  // balóny
  for (const [x, y] of [[30, 236], [52, 222], [44, 256]]) s += `<path d="M${x} ${y + 12} C${x + 6} ${y + 50} ${x - 4} ${y + 70} 44 330" fill="none" stroke="#d6c2c6" stroke-width=".7"/>${heart(x, y, 26, '#f1c9c6', 'stroke="#e3aeb0" stroke-width=".8"')}`;
  // stolík s lampášmi
  s += `<path d="M14 330 h68 v8 h-68z" fill="#c98f5f"/><path d="M20 338 l-6 62 h6 l6 -62z M76 338 l6 62 h-6 l-6 -62z" fill="#b97c4d"/>`;
  s += lantern(34, 290, 34, '#c46d3c') + lantern(62, 300, 26, '#b8a3c4');
  s += roseVine(r, 14, 334, 82, 334, 7, 3.6);
  // stromčeky v kvetináčoch
  for (const [x, R] of [[226, 26], [272, 20]]) {
    s += `<rect x="${x - 2}" y="${300 - R}" width="4" height="${R + 50}" fill="#a77c57"/><path d="M${x - 2} ${330} q-6 6 -2 10 M${x + 2} ${330} q6 6 2 10" stroke="#e7a3b5" stroke-width="2" fill="none"/>`;
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * R; s += leaf(x + Math.cos(a) * d, 280 - R + Math.sin(a) * d, r() * 6.28, 9, 3.6, ['#2f6e58', '#3f8a6c', '#5aa184', '#c9a85e'][Math.floor(r() * 4)]); }
    s += `<path d="M${x - 16} 350 h32 l-4 48 h-24z" fill="#efeef1" stroke="#d9d6dc"/><rect x="${x - 17}" y="350" width="34" height="5" fill="#e2c87e"/>`;
  }
  s += lantern(250, 360, 26, '#a991c0');
  return svg(s);
}
function slFront() {
  const r = rng(23);
  let s = '';
  for (let i = 0; i < 9; i++) {
    const x = 10 + i * 35 + (r() - 0.5) * 10, y = 384 + (r() - 0.5) * 8, R = 10 + r() * 6;
    for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.28; s += `<ellipse cx="${f1(x + Math.cos(a) * R * 0.5)}" cy="${f1(y + Math.sin(a) * R * 0.5)}" rx="${f1(R * 0.45)}" ry="${f1(R * 0.3)}" transform="rotate(${f1(a * 57.3)} ${f1(x + Math.cos(a) * R * 0.5)} ${f1(y + Math.sin(a) * R * 0.5)})" fill="none" stroke="#c9a85e" stroke-width=".9"/>`; }
    s += leaf(x + R, y + 4, -0.6, 16, 5, 'none', '#c9a85e', 0.9) + leaf(x - R, y + 6, -2.4, 14, 4.5, 'none', '#c9a85e', 0.9);
  }
  return svg(s);
}
function slFloor() {
  return svg(`<rect width="300" height="300" fill="#f6f4f2"/>`, '0 0 300 300');
}

// ---------------------------------------------------------------- obsah (spoločná štruktúra, vzhľad určí CSS témy)
const DIV = {
  altanok: '<svg class="pp-div" viewBox="0 0 160 24" aria-hidden="true"><path d="M0 12 H56 M104 12 H160" stroke="#c9a24f" stroke-width=".8"/><path d="M80 4 c-4 -6 -12 -2 -8 5 l8 8 l8 -8 c4 -7 -4 -11 -8 -5z" fill="none" stroke="#c9a24f" stroke-width="1"/><circle cx="62" cy="12" r="1.6" fill="#c9a24f"/><circle cx="98" cy="12" r="1.6" fill="#c9a24f"/></svg>',
  slavnost: '<svg class="pp-div" viewBox="0 0 160 26" aria-hidden="true"><path d="M0 4 Q80 22 160 4" fill="none" stroke="#9aa3ab" stroke-width=".8"/>' + [20, 40, 60, 80, 100, 120, 140].map((x) => { const y = 4 + 18 * 4 * (x / 160) * (1 - x / 160) * 0.5 + 4; return heart(x, y + 4, 9, x === 80 ? '#d9789a' : '#fff', 'stroke="#c7ccd2" stroke-width=".6"'); }).join('') + '</svg>',
};
function h2(t, script) {
  const [a, b] = splitTitle(t);
  if (!script && !a) return `<h2 class="pp-h2 rv"><span class="scr">${esc(b)}</span></h2>`;
  return `<h2 class="pp-h2 rv"><span class="scr">${esc(script || a)}</span>${esc(script ? t : b)}</h2>`;
}
function mainHtml(M, k) {
  const dv = DIV[k];
  const card = (c) => `<div class="pp-card rv">${c.title ? `<h3>${esc(c.title)}</h3>` : ''}${c.subtitle ? `<p class="k">${esc(c.subtitle)}</p>` : ''}${c.text ? `<p>${para(c.text)}</p>` : ''}</div>`;
  return `<main class="pp-main">
${M.showStory ? `<section class="pp-sec" id="pribeh"><div class="col c">
${h2(M.st.title)}${dv}
${M.st.text ? `<p class="lead rv">${para(M.st.text)}</p>` : ''}
${M.stItems.length ? `<ol class="pp-story">${M.stItems.map((s) => `<li class="rv"><b>${esc(s.year)}</b><p>${br(s.text)}</p></li>`).join('')}</ol>` : ''}
</div></section>` : ''}
${M.wed ? `<section class="pp-sec alt c"><div class="col">
<h2 class="pp-h2 rv"><span class="scr">do svadby</span>zostáva</h2>${dv}
<div class="pp-cd rv" id="cd"></div>
</div></section>` : ''}
<section class="pp-sec" id="rsvp"><div class="col">
<h2 class="pp-h2 c rv"><span class="scr">prídete?</span>Potvrdenie účasti</h2>${dv}
<p class="lead c rv">${M.deadlineText}</p>
<div class="pp-form rv">
<form id="f" novalidate>
<h3>${esc(M.rv.question || 'Zúčastníte sa?')}</h3>
${M.dp ? `<p class="when">${cap(M.dayName)} ${M.dateLong}</p>` : ''}
${rsvpFields(M)}
<button class="send" type="submit">Odoslať odpoveď</button>
<div class="msg" id="msg" role="alert"></div>
</form>
<div class="thanks" id="ok" role="status"></div>
</div>
</div></section>
${M.showSchedule ? `<section class="pp-sec alt c" id="program"><div class="col">
${h2(M.sc.title, 'priebeh dňa')}${dv}
<ol class="pp-tl">${M.items.map((s) => `<li class="rv"><i></i><b>${esc(s.time)}</b><span>${esc(s.title)}</span></li>`).join('')}</ol>
${M.sc.note ? `<p class="lead rv">${br(M.sc.note)}</p>` : ''}
</div></section>` : ''}
${M.sections.map((s, n) => `<section class="pp-sec c${n % 2 ? ' alt' : ''}" id="s-${s.i}"><div class="col">
${h2(s.title)}${dv}
${s.text ? `<p class="lead rv">${para(s.text)}</p>` : ''}
${s.cards.length ? `<div class="pp-cards">${s.cards.map(card).join('')}</div>` : ''}
</div></section>`).join('')}
${M.showGallery ? `<section class="pp-sec c" id="fotky"><div class="col">
${h2(M.ga.title)}${dv}
${M.ga.text ? `<p class="lead rv">${para(M.ga.text)}</p>` : ''}
<div class="gal" id="gal" tabindex="0" aria-label="Galéria, posúvajte do strán">${M.photos.map((p, i) => `<div class="ga">${photo(p, i, k === 'altanok' ? { top: ['#f6e1db', '#efe7e2', '#ecd9d4'], bottom: ['#d9a7a1', '#c9a24f', '#b9b4bb'], figure: '#5d4a4f', vb: '300 400', id: 'ppg' } : { top: ['#dfe4e8', '#f3e3e6', '#e8ece9'], bottom: ['#d9789a', '#3f8a6c', '#9aa3ab'], figure: '#3d4149', vb: '300 400', id: 'ppg' })}${p.caption ? `<span>${esc(p.caption)}</span>` : ''}</div>`).join('')}</div>
<div class="gnav"><button type="button" id="gp" aria-label="Predchádzajúca fotka">&#8592;</button><button type="button" id="gn" aria-label="Ďalšia fotka">&#8594;</button></div>
</div></section>` : ''}
<footer class="pp-sec pp-foot c" id="kontakt"><div class="col">
<h2 class="pp-h2 rv"><span class="scr">${esc(M.co.title || 'Tešíme sa na Vás')}</span>${esc(M.a)} &amp; ${esc(M.b)}</h2>${dv}
${M.co.text ? `<p class="rv">${para(M.co.text)}</p>` : ''}
${M.co.footnote ? `<p class="rv">${br(M.co.footnote)}</p>` : ''}
<small>Pozvánka od <a href="/" style="color:inherit">ÁNO, prídem</a></small>
</div></footer>
</main>`;
}
const inviteBlock = (M) => `
<p class="pk">${esc(M.inviteLines[0] || 'S láskou Vás pozývame')}</p>
<p class="pn">${esc(M.a)}<small>&amp;</small>${esc(M.b)}</p>
<p class="pk">${esc(M.inviteLines[1] || 'na našu svadbu')}</p>
${M.dp ? `<p class="pd"><span>${cap(M.dayName)}</span><b>${M.dp.d}. ${esc(MON[M.dp.m - 1])} ${M.dp.y}</b>${M.time ? `<span>o ${esc(M.time)}</span>` : ''}</p>` : ''}
${M.place ? `<p class="pp-place">${M.placeLabel ? `<small>${esc(M.placeLabel)}</small>` : ''}${esc(M.place)}</p>` : ''}`;

// ---------------------------------------------------------------- spustenie
function run(root, d, opts, k) {
  const M = model(d);
  const R = runtime(root, opts);
  const T = 't-' + k;
  root.classList.add(T, 'js', 'pp');
  const alt = k === 'altanok';

  const layers = alt
    ? [['back', -300, altBack()], ['couple', -232, altCouple()], ['gazebo', -200, altGazebo()], ['rail', -120, altRail()], ['urns', -55, altUrns()], ['front', 0, altFront()]]
    : [['back', -320, slBack()], ['tree', -290, slTree()], ['tent', -230, slTent()], ['arch', -160, slArch()], ['props', -80, slProps()], ['front', 0, slFront()]];

  const tentText = alt ? '' : `<div class="pp-door"><p class="dk">Vitajte</p><p class="dn">${esc(M.a)}<small>&amp;</small>${esc(M.b)}</p>${M.dp ? `<p class="dd">${pad(M.dp.d)} · ${pad(M.dp.m)} · ${M.dp.y}</p>` : ''}</div>
<div class="pp-cur l" id="cl">${slCurtain('l')}</div><div class="pp-cur r" id="cr">${slCurtain('r')}</div>`;

  root.innerHTML = `
<button class="mbtn" id="mbtn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i></button>
<nav class="menu" id="menu" aria-label="Sekcie">${M.navHtml}</nav>
<div class="pp-intro" id="intro">
<div class="pp-scene" id="scene">
<div class="pp-cam"><div class="pp-world" id="world">
<div class="pp-floor" id="floor">${alt ? altFloor() : slFloor()}</div>
${layers.map(([n, z, s]) => `<div class="pp-l pp-${n}" data-z="${z}">${s}${n === 'tent' ? tentText : ''}</div>`).join('')}
</div></div>
${alt ? '' : '<div class="pp-hearts" id="hearts" aria-hidden="true"></div>'}
<div class="pp-reveal" id="reveal">${alt ? `<div class="pp-paper">${inviteBlock(M)}</div>` : `<div class="pp-glowtext">${inviteBlock(M)}</div>`}</div>
<button class="pp-open" id="opener" type="button">${alt ? 'Rozložiť pozvánku' : 'Vstúpiť na oslavu'}</button>
<div class="pp-cue" id="cue" aria-hidden="true">Posuňte nižšie<i></i></div>
</div>
</div>
<section class="pp-sec pp-inv c" id="pozvanka"><div class="col"><div class="pp-invcard rv">${inviteBlock(M)}</div></div></section>
${mainHtml(M, k)}`;

  const { $, reduce } = R;
  const intro = $('intro'), scene = $('scene'), world = $('world'), floor = $('floor'), reveal = $('reveal'), opener = $('opener'), cue = $('cue'), mbtn = $('mbtn');
  const L = R.qa('.pp-l').map((el) => ({ el, z: +el.dataset.z }));
  const cl = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const curL = $('cl'), curR = $('cr'), hearts = $('hearts');

  if (hearts) { const r = rng(2); for (let i = 0; i < 22; i++) { const e = document.createElement('i'); e.style.left = (r() * 100).toFixed(1) + '%'; e.style.animationDelay = (-r() * 9).toFixed(1) + 's'; e.style.animationDuration = (7 + r() * 5).toFixed(1) + 's'; e.style.setProperty('--s', (0.6 + r() * 0.8).toFixed(2)); e.style.setProperty('--c', ['#f2c6d2', '#e7a3b5', '#fff'][i % 3]); hearts.appendChild(e); } }

  // hĺbka, pri ktorej vrstva zmizne skôr, než prejde „cez kameru“
  const fadeAt = P * 0.7;
  function frame(p) {
    let cam, tilt;
    if (alt) {
      // 1) karta sa rozloží (vrstvy sa postavia zo zeme, pohľad sa skloní spredu)
      const u = cl(p, 0, 0.4);
      tilt = 26 * (1 - ease(cl(p, 0, 0.5)));
      L.forEach(({ el, z }, i) => {
        const s = ease(cl(u, 0.05 + i * 0.1, 0.45 + i * 0.1));
        el.dataset.rx = (64 * (1 - s)).toFixed(2);
      });
      // 2) kamera prejde dopredu cez vrstvy
      cam = 470 * ease(cl(p, 0.42, 0.86));
      const rv = ease(cl(p, 0.78, 0.97));
      reveal.style.opacity = rv.toFixed(3);
      reveal.style.transform = `translateY(${(1 - rv) * 40}px)`;
      scene.style.setProperty('--dim', (rv * 0.55).toFixed(3));
    } else {
      // 1) vrstvy sa vysunú zdola ako papierové divadlo
      tilt = 10 * (1 - ease(cl(p, 0, 0.4)));
      L.forEach(({ el }, i) => {
        const s = ease(cl(p, i * 0.045, 0.16 + i * 0.045));
        el.dataset.ty = ((1 - s) * 70).toFixed(2);
        el.dataset.op = s.toFixed(3);
      });
      // 2) lampáše sa rozsvietia, 3) závesy sa odhrnú, 4) kamera vojde do stanu
      scene.style.setProperty('--lit', cl(p, 0.24, 0.38).toFixed(3));
      const o = ease(cl(p, 0.36, 0.52));
      curL.style.transform = `scaleX(${1 - o * 0.78})`;
      curR.style.transform = `scaleX(${1 - o * 0.78})`;
      hearts.style.opacity = (cl(p, 0.4, 0.55) * (1 - cl(p, 0.9, 1))).toFixed(3);
      cam = 640 * ease(cl(p, 0.5, 0.9));
      const rv = cl(p, 0.84, 0.97);
      reveal.style.opacity = rv.toFixed(3);
      $('scene').querySelector('.pp-door').style.opacity = (1 - rv).toFixed(3);
    }
    world.style.transform = `translateZ(${cam.toFixed(1)}px) rotateX(${tilt.toFixed(2)}deg)`;
    L.forEach(({ el, z }) => {
      const eff = z + cam;
      el.style.opacity = (cl(fadeAt + 120 - eff, 0, 120) * (alt ? 1 : +(el.dataset.op ?? 1))).toFixed(3);
      el.style.visibility = eff > fadeAt + 120 ? 'hidden' : '';
      el.style.transform = `translateZ(${z}px)` + (alt ? ` rotateX(${el.dataset.rx || 0}deg)` : ` translateY(${el.dataset.ty || 0}%)`);
      if (!alt) el.style.clipPath = `inset(-60% -30% ${el.dataset.ty || 0}% -30%)`;
    });
    floor.style.opacity = cl(fadeAt + 300 - cam, 0, 200).toFixed(3);
    opener.style.opacity = 1 - cl(p, 0, 0.05);
    opener.style.pointerEvents = p > 0.04 ? 'none' : '';
    cue.style.opacity = 1 - cl(p, 0, 0.05);
    mbtn.classList.toggle('show', p > 0.95);
  }
  R.on(opener, 'click', () => R.glide(intro.offsetTop + intro.offsetHeight - innerHeight, 7000));

  R.countdown(M, (Dd, Hh, Mi) => {
    $('cd').innerHTML = [[Dd, 'deň', 'dni', 'dní'], [Hh, 'hodina', 'hodiny', 'hodín'], [Mi, 'minúta', 'minúty', 'minút']]
      .map(([v, a, b, c]) => `<div><b>${v}</b><span>${plural(v, a, b, c)}</span></div>`).join('');
  }, () => { $('cd').innerHTML = '<div class="wide"><b>Už sme svoji</b></div>'; });

  R.reveal('.rv');
  R.onScroll(() => {
    if (reduce) frame(1); else { const r = intro.getBoundingClientRect(); frame(cl(-r.top, 0, intro.offsetHeight - innerHeight)); }
  });
  R.menu({ delay: 0.1 });
  R.gallery(0.7);
  R.rsvp(M, (yes, first, r) => `<div class="scr">${yes ? 'ďakujeme' : 'škoda'}</div><h3>${first}</h3><p class="lead">${R.thanksText(M, yes, r)}</p>`);
  return R.cleanup(() => root.classList.remove(T, 'js', 'pp'));
}

export const renderAltanok = (root, d, opts = {}) => run(root, d, opts, 'altanok');
export const renderSlavnost = (root, d, opts = {}) => run(root, d, opts, 'slavnost');
