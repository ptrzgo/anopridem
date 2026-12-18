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
const AV = '0 0 400 400';
function goldBranch(r, x, y, len, dir, gold) {
  // visiaca zlatá vetvička z línií
  let d = `M${x} ${y}`, s = '', px = x, py = y;
  const pts = [];
  for (let i = 1; i <= 7; i++) {
    const t = i / 7, nx = x + dir * len * 0.32 * Math.sin(t * 1.7), ny = y + len * t;
    d += ` Q${f1((px + nx) / 2 + dir * 6)} ${f1((py + ny) / 2)} ${f1(nx)} ${f1(ny)}`;
    pts.push([nx, ny]); px = nx; py = ny;
  }
  s += `<path d="${d}" fill="none" stroke="${gold}" stroke-width="1"/>`;
  pts.forEach(([lx, ly], i) => {
    s += leaf(lx, ly, (i % 2 ? 0.6 : 2.5) + (r() - 0.5) * 0.5, 14 - i, 4.6 - i * 0.4, 'none', gold, 0.8);
    if (i % 2 === 0) for (let k = 0; k < 6; k++) s += `<circle cx="${f1(lx + dir * (4 + k * 1.1))}" cy="${f1(ly + 4 + k * 3)}" r="${f1(1.9 - k * 0.22)}" fill="none" stroke="${gold}" stroke-width=".6"/>`;
  });
  return s;
}
// visiaci strapec glycínie
function wisteria(r, x, y, len, cols) {
  let s = '';
  const rows = Math.round(len / 3.2);
  for (let i = 0; i < rows; i++) {
    const t = i / rows, w = (1 - t) * 9 + 1.5, n = Math.max(1, Math.round(w / 2.6));
    for (let k = 0; k < n; k++) {
      const cx = x + (n === 1 ? 0 : (k / (n - 1) - 0.5) * w * 2) + (r() - 0.5) * 2, cy = y + t * len + (r() - 0.5) * 2;
      s += `<circle cx="${f1(cx + Math.sin(t * 3) * 2)}" cy="${f1(cy)}" r="${f1(2.1 - t * 0.9)}" fill="${cols[Math.floor(r() * cols.length)]}"/>`;
    }
  }
  return s;
}
const WIS = ['#e8b9c3', '#f6dfe3', '#d9a3b4', '#fff6f4', '#cdb7d3'];
function cypress(x, b, h, c) {
  return `<path d="M${x} ${b - h} C${x + h * 0.11} ${b - h * 0.7} ${x + h * 0.12} ${b - h * 0.25} ${x + h * 0.06} ${b} L${x - h * 0.06} ${b} C${x - h * 0.12} ${b - h * 0.25} ${x - h * 0.11} ${b - h * 0.7} ${x} ${b - h}Z" fill="${c}"/>`;
}
function altBack() {
  const r = rng(3);
  let s = `<defs>${goldDefs('ag0')}<linearGradient id="ab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbefeb"/><stop offset=".55" stop-color="#f3dfd8"/><stop offset="1" stop-color="#ebcdc5"/></linearGradient><radialGradient id="asun" cx="50%" cy="38%" r="45%"><stop offset="0" stop-color="#fffaf3"/><stop offset="1" stop-color="#fffaf3" stop-opacity="0"/></radialGradient></defs>`;
  s += `<rect width="400" height="400" rx="2" fill="url(#ab)"/><rect width="400" height="400" fill="url(#asun)"/>`;
  // obláčiky
  for (const [x, y, w] of [[70, 70, 60], [300, 54, 74], [210, 30, 40]]) s += `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.18}" fill="#fff" opacity=".55"/><ellipse cx="${x + w * 0.3}" cy="${y - 5}" rx="${w * 0.5}" ry="${w * 0.15}" fill="#fff" opacity=".5"/>`;
  // vzdialená záhrada: cyprusy a hmla
  for (let i = 0; i < 14; i++) s += cypress(10 + i * 29 + (r() - 0.5) * 10, 262, 60 + r() * 50, i % 2 ? '#d8cdd0' : '#cfc3c7');
  s += `<path d="M0 270 C40 252 80 266 120 254 C160 242 200 262 240 252 C280 242 320 260 360 250 C380 246 392 250 400 252 V400 H0Z" fill="#e2d6d6" opacity=".9"/>`;
  s += `<path d="M0 300 C50 284 100 296 150 286 C210 274 260 296 320 284 C360 276 390 286 400 284 V400 H0Z" fill="#ead8d3"/>`;
  // ružové a sivé lístie
  for (let i = 0; i < 36; i++) {
    const left = i % 2 === 0, x = left ? 6 + r() * 90 : 304 + r() * 90, y = 14 + r() * 230;
    s += leaf(x, y, r() * 6.28, 11 + r() * 9, 3.2 + r() * 2, ['#e5bdb8', '#d8d3d7', '#f0cfca', '#cfc8cc'][i % 4]);
  }
  for (const [x, l, d] of [[40, 130, 1], [78, 90, 1], [112, 60, 1], [362, 140, -1], [322, 96, -1], [288, 62, -1]]) s += goldBranch(r, x, 0, l, d, 'url(#ag0)');
  for (const [x, l] of [[58, 70], [96, 54], [130, 38], [344, 76], [306, 58], [272, 40]]) s += wisteria(r, x, 6, l, WIS);
  // vtáčiky a zlaté bodky
  s += `<path d="M316 180 q6 -6 12 0 q-6 -2 -12 0 M330 174 q5 -5 10 0 q-5 -2 -10 0" fill="none" stroke="#b9b9c0" stroke-width="1.4" stroke-linecap="round"/><path d="M84 160 q5 -5 10 0 q-5 -2 -10 0" fill="none" stroke="#c7a35a" stroke-width="1.2"/>`;
  for (let i = 0; i < 90; i++) s += `<circle cx="${f1(r() * 400)}" cy="${f1(r() * 260)}" r="${f1(0.5 + r() * 0.9)}" fill="#d0ab5e" opacity="${f1(0.4 + r() * 0.5)}"/>`;
  return svg(s, AV);
}
// záhradné oblúky s ružami a živý plot
function trellis(r, cx, w, top) {
  const x1 = cx - w / 2, x2 = cx + w / 2;
  let s = `<path d="M${x1} 330 V${top + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x2} ${top + w / 2} V330" fill="none" stroke="#fff" stroke-width="5"/><path d="M${x1 + 6} 330 V${top + w / 2} A${w / 2 - 6} ${w / 2 - 6} 0 0 1 ${x2 - 6} ${top + w / 2} V330" fill="none" stroke="#fff" stroke-width="2"/>`;
  for (let y = top + w / 2 + 10; y < 326; y += 12) s += `<line x1="${x1}" y1="${y}" x2="${x1 + 6}" y2="${y}" stroke="#fff" stroke-width="1.4"/><line x1="${x2 - 6}" y1="${y}" x2="${x2}" y2="${y}" stroke="#fff" stroke-width="1.4"/>`;
  s += roseVine(r, x1 + 3, 328, x1 + 3, top + w / 2, 7, 3.6) + roseVine(r, x2 - 3, 328, x2 - 3, top + w / 2, 7, 3.6);
  for (let i = 0; i <= 8; i++) { const a = Math.PI * (1 + i / 8); s += roseVine(r, cx + Math.cos(a) * (w / 2 - 3), top + w / 2 + Math.sin(a) * (w / 2 - 3), cx + Math.cos(a) * (w / 2 - 3), top + w / 2 + Math.sin(a) * (w / 2 - 3), 1, 3.8); }
  return s;
}
function altGarden() {
  const r = rng(6);
  let s = '';
  s += trellis(r, 58, 64, 190) + trellis(r, 342, 64, 190);
  // živý plot so zlatým lemom
  s += `<path d="M0 318 C20 306 40 314 60 306 C80 300 100 312 120 306 L120 336 H0Z M280 306 C300 312 320 300 340 306 C360 314 380 306 400 318 V336 H280Z" fill="#a9bfa8"/>`;
  for (let i = 0; i < 40; i++) { const left = i % 2, x = left ? r() * 120 : 280 + r() * 120; s += leaf(x, 312 + r() * 20, r() * 6.28, 7, 2.6, ['#8fae91', '#b7ccb4', '#7f9f84'][i % 3]); }
  s += `<path d="M0 336 H120 M280 336 H400" stroke="#d6b46a" stroke-width="1.2"/>`;
  return svg(s, AV);
}
function altCouple() {
  const r = rng(44);
  let bq = '';
  for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = r() * 4.5, x = 195 + Math.cos(a) * d, y = 321 + Math.sin(a) * d * 0.8; bq += leaf(x, y, r() * 6.28, 5, 1.8, '#7f9a7a'); }
  for (const [x, y, c, d] of [[193, 320, '#fbf4ef', '#d9c4bc'], [197, 322, '#f2c9c6', '#c98f8f'], [194, 324, '#efe6dc', '#cbb8a8'], [198, 318, '#fbf4ef', '#d9c4bc'], [191, 323, '#e9c7c0', '#c48e86']]) bq += rose(x, y, 2.4, c, d);
  bq += `<path d="M196 326 C197 332 196 338 198 344 M194 326 C192 333 193 338 191 343" fill="none" stroke="#7f9a7a" stroke-width=".7"/>`;
  const s = `<defs>
<pattern id="lace" width="3.4" height="3.4" patternUnits="userSpaceOnUse"><circle cx="1.7" cy="1.7" r=".75" fill="none" stroke="#dcd2c8" stroke-width=".3"/><circle cx="0" cy="0" r=".3" fill="#e0d6cd"/></pattern>
<linearGradient id="gown" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f1ebe5"/><stop offset=".55" stop-color="#fdfbf8"/><stop offset="1" stop-color="#ece4dc"/></linearGradient>
<linearGradient id="suit" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#555a66"/><stop offset=".6" stop-color="#454954"/><stop offset="1" stop-color="#3b3f49"/></linearGradient>
</defs>
<g>
<!-- závoj -->
<path d="M178 276 C168 292 158 332 147 397 L124 399 C138 360 158 312 175 280Z" fill="#fff" opacity=".55"/>
<path d="M178 276 C168 292 158 332 147 397" fill="none" stroke="#fff" stroke-width=".9" stroke-dasharray="1 2" opacity=".9"/>
<!-- nevesta -->
<path d="M180 323 L191 323 C197 342 205 370 212 398 L132 399 C148 396 159 391 166 380 C172 362 177 340 180 323Z" fill="url(#gown)" stroke="#e6ddd3" stroke-width=".6"/>
<path d="M180 323 L191 323 C197 342 205 370 212 398 L132 399 C148 396 159 391 166 380 C172 362 177 340 180 323Z" fill="url(#lace)" opacity=".55"/>
<path d="M184 327 C182 350 176 375 166 396 M188 327 C190 352 194 376 199 397 M186 327 C186 352 185 378 183 397" fill="none" stroke="#e3d8cd" stroke-width=".7"/>
<path d="M179 297 C182 295 192 295 195 297 L194 310 C193 316 192 320 191 324 L180 324 C179 318 178 310 179 297Z" fill="url(#gown)" stroke="#e6ddd3" stroke-width=".6"/>
<path d="M179 297 C182 295 192 295 195 297 L194 310 C193 316 192 320 191 324 L180 324 C179 318 178 310 179 297Z" fill="url(#lace)" opacity=".7"/>
<path d="M180 323 Q186 325 191 323" fill="none" stroke="#d8c6b4" stroke-width="1.1"/>
<path d="M184.5 289 C185 293 184.5 296 183.5 298 L190 298 C189 296 188.6 293 189 289Z" fill="#efe1d7"/>
<path d="M193 300 C198 306 202 312 205 318 L203 320 C199 315 195 309 191 304Z" fill="#efe1d7"/>
<g transform="translate(186 288) scale(.86) translate(-186 -288)"><path d="M180 276 C181 270 187 268 191 271 C194 273 194 277 194 279 L196 282 L194 283 C194 285 193 287 193 287 C193 289 191 291 188 291 C185 291 182 289 181 286 C179 283 179 279 180 276Z" fill="#efe1d7"/>
<path d="M179 286 C175 280 177 270 185 268 C191 267 194 271 193 274 C189 272 184 273 182 277 C181 281 182 285 179 286Z" fill="#8a6a56"/><circle cx="178" cy="279" r="4.6" fill="#7d5e4b"/>
<circle cx="181" cy="275" r=".9" fill="#fff"/><circle cx="179" cy="276.5" r=".8" fill="#fff"/><circle cx="177" cy="278.5" r=".8" fill="#fff"/></g>
${bq}
<!-- ženích -->
<path d="M216 338 L240 338 L238 396 L230 396 L228 352 L226 396 L218 396Z" fill="#41454f"/>
<ellipse cx="221.5" cy="397" rx="4.6" ry="1.8" fill="#2b2d33"/><ellipse cx="234" cy="397" rx="4.6" ry="1.8" fill="#2b2d33"/>
<path d="M213 293 C218 290 234 290 240 293 C243 300 243 318 242 340 L214 340 C212 320 211 302 213 293Z" fill="url(#suit)"/>
<path d="M221 292 L227 305 L232 292Z" fill="#fbfaf7"/><path d="M226 294 L228 294 L228.6 304 L227 307 L225.4 304Z" fill="#6b6f7a"/>
<path d="M219 292 L226 311 L222 297Z M234 292 L228 311 L231.5 297Z" fill="#5f6470"/>
<circle cx="227" cy="316" r=".8" fill="#2f323a"/><circle cx="227" cy="324" r=".8" fill="#2f323a"/>
<path d="M214 298 C210 305 207 312 205 318 L207 320 C211 314 215 308 218 302Z" fill="url(#suit)"/>
<circle cx="205.5" cy="319" r="2.4" fill="#efe1d7"/>
<path d="M222.5 283 C223 287 222.5 290 221.5 292 L230 292 C229 290 228.6 287 229 283Z" fill="#ead9cd"/>
<g transform="translate(224 283) scale(.86) translate(-224 -283)"><path d="M232 268 C231 263 224 261 220 264 C217 266 217 270 217 272 L214 275 L216 276 C216 278 217 280 217 281 C217 283 219 285 222 285 C226 286 230 284 231 280 C233 276 233 272 232 268Z" fill="#ead9cd"/>
<path d="M218 266 C219 260 229 258 233 263 C235 267 234 272 232 274 C231 270 229 266 224 266 C221 266 219 267 218 266Z" fill="#3f3936"/></g>
${rose(236, 300, 2.1, '#fbf4ef', '#d9c4bc')}${leaf(237, 302, 1.2, 4, 1.4, '#7f9a7a')}
</g>`;
  return svg(s, AV);
}
// výhľad za párom: jazero, vŕby a teplé svetlo (viditeľné medzi stĺpmi altánku)
function altVista() {
  const r = rng(52);
  let s = `<defs><radialGradient id="vglow" cx="50%" cy="72%" r="42%"><stop offset="0" stop-color="#fff7ea"/><stop offset=".6" stop-color="#fbe7df" stop-opacity=".6"/><stop offset="1" stop-color="#fbe7df" stop-opacity="0"/></radialGradient>
<linearGradient id="lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e6ec"/><stop offset="1" stop-color="#d9dbe3"/></linearGradient></defs>`;
  s += `<rect x="120" y="214" width="160" height="186" fill="url(#vglow)"/>`;
  s += `<path d="M118 304 C140 292 160 300 182 290 C204 282 226 296 250 288 C266 284 276 290 284 292 V330 H118Z" fill="#ddd2d8"/>`;
  s += `<path d="M118 314 C150 306 176 312 204 304 C232 298 258 310 284 304 V334 H118Z" fill="#d3c8cf"/>`;
  s += `<rect x="118" y="326" width="166" height="26" fill="url(#lake)"/>`;
  for (let i = 0; i < 9; i++) s += `<line x1="${f1(150 + r() * 100)}" y1="${f1(330 + r() * 18)}" x2="${f1(160 + r() * 100)}" y2="${f1(330 + r() * 18)}" stroke="#fff" stroke-width=".8" opacity=".7"/>`;
  s += `<ellipse cx="200" cy="336" rx="18" ry="2" fill="#fff" opacity=".8"/>`;
  // vŕby
  for (const [x, dir] of [[138, 1], [262, -1]]) {
    s += `<path d="M${x} 352 C${x} 330 ${x + dir * 2} 310 ${x + dir * 6} 290" stroke="#9e8f8c" stroke-width="2.4" fill="none"/>`;
    s += `<ellipse cx="${x + dir * 8}" cy="282" rx="24" ry="14" fill="#b9cbb5"/><ellipse cx="${x + dir * 14}" cy="276" rx="14" ry="9" fill="#c9d7c4"/>`;
    for (let k = 0; k < 22; k++) { const sx = x + dir * 8 + (r() - 0.5) * 44, sy = 274 + r() * 10, out = sx > x + dir * 8 ? 1 : -1; s += `<path d="M${f1(sx)} ${f1(sy)} C${f1(sx + out * 6)} ${f1(sy + 6)} ${f1(sx + out * 7)} ${f1(sy + 24)} ${f1(sx + out * 6)} ${f1(sy + 34 + r() * 18)}" fill="none" stroke="${['#a9bfa8', '#c3d1bf', '#93ab93'][k % 3]}" stroke-width="1.6" stroke-linecap="round" opacity=".9"/>`; }
  }
  // tráva a svetlý chodník k jazeru
  s += `<path d="M118 352 H284 V400 H118Z" fill="#e6d1ca"/><path d="M186 400 L196 352 H204 L214 400Z" fill="#f4e5df"/>`;
  for (let i = 0; i < 30; i++) { const x = 120 + r() * 160; s += `<path d="M${f1(x)} ${f1(356 + r() * 40)} l${f1((r() - 0.5) * 3)} -5" stroke="#b7c6b2" stroke-width=".8"/>`; }
  return svg(s, AV);
}
function altGazebo() {
  const r = rng(8);
  let s = `<defs>${goldDefs('ag1')}<linearGradient id="acol" x1="0" x2="1"><stop offset="0" stop-color="#efebe8"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#e4dfdc"/></linearGradient></defs>`;
  // zadné stĺpy (tenšie, svetlejšie)
  for (const x of [150, 242]) s += `<rect x="${x}" y="212" width="8" height="140" fill="#f4eeec"/><rect x="${x - 2}" y="212" width="12" height="4" fill="#efe1d9"/>`;
  // kupola
  s += `<path d="M98 194 C96 118 150 74 200 70 C250 74 304 118 302 194Z" fill="#fff" opacity=".8"/>`;
  for (let k = -4; k <= 4; k++) s += `<path d="M${200 + k * 24} 194 C${200 + k * 22} 140 ${200 + k * 8} 90 200 72" fill="none" stroke="url(#ag1)" stroke-width="2.2"/>`;
  s += `<path d="M98 194 C96 118 150 74 200 70 C250 74 304 118 302 194" fill="none" stroke="url(#ag1)" stroke-width="3.8"/>`;
  s += `<path d="M120 140 C150 128 250 128 280 140" fill="none" stroke="url(#ag1)" stroke-width="1.6"/><path d="M108 170 C150 158 250 158 292 170" fill="none" stroke="url(#ag1)" stroke-width="1.6"/>`;
  // ozdobná špica s vtáčikmi
  s += `<path d="M200 72 C190 58 196 44 208 48 C216 51 212 62 203 60" fill="none" stroke="url(#ag1)" stroke-width="2.6"/><path d="M200 72 C210 58 204 44 192 48 C184 51 188 62 197 60" fill="none" stroke="url(#ag1)" stroke-width="2.6"/><circle cx="200" cy="68" r="3.4" fill="url(#ag1)"/>${heart(200, 40, 14, 'url(#ag1)')}`;
  s += `<path d="M86 176 c-8 -4 -10 -14 -2 -16 c6 -1 8 6 3 8 M314 176 c8 -4 10 -14 2 -16 c-6 -1 -8 6 -3 8" fill="none" stroke="url(#ag1)" stroke-width="2"/><path d="M76 168 q6 -6 12 -2 l-2 3 q-5 -2 -10 -1z M324 168 q-6 -6 -12 -2 l2 3 q5 -2 10 -1z" fill="url(#ag1)"/>`;
  for (let k = 0; k < 9; k++) { const cx = 104 + k * 24; s += `<path d="M${cx} 190 a5 5 0 1 1 6 -4 a3 3 0 1 1 -4 2" fill="none" stroke="url(#ag1)" stroke-width="1.6"/>`; }
  s += `<path d="M200 116 c-7 -9 -20 -2 -13 9 l13 13 l13 -13 c7 -11 -6 -18 -13 -9z" fill="#c5c5cc"/><path d="M190 112 l3 3 M206 110 l2 4" stroke="#fff" stroke-width="1"/>`;
  s += roseVine(r, 102, 190, 146, 104, 7, 3.6) + roseVine(r, 298, 190, 254, 104, 7, 3.6);
  // kladie s krajkou
  s += `<rect x="90" y="192" width="220" height="15" fill="url(#ag1)"/><rect x="94" y="207" width="212" height="7" fill="#fff"/>`;
  for (let x = 96; x < 304; x += 8) s += `<path d="M${x} 214 a4 4 0 0 0 8 0" fill="#fff" stroke="#e3d3cc" stroke-width=".7"/><circle cx="${x + 4}" cy="216" r=".9" fill="#d9c2b9"/>`;
  for (const x of [130, 200, 270]) s += heart(x, 202, 7, '#fff');
  // girlanda medzi prednými stĺpmi + visiace srdce
  s += `<path d="M132 222 Q200 262 268 222" fill="none" stroke="#5b8766" stroke-width="1.2"/>`;
  for (let i = 0; i <= 12; i++) { const t = i / 12, x = 132 + 136 * t, y = 222 + 80 * t * (1 - t) * 0.5 * 2 * 0.5 * 2; const [c, dk] = ROSES[i % 4]; s += leaf(x, y, r() * 6.28, 8, 3, '#5b8766') + rose(x, y + 1, 3.6 + (i % 3) * 0.6, c, dk); }
  s += `<line x1="200" y1="194" x2="200" y2="242" stroke="#c9a24f" stroke-width=".6"/>${heart(200, 248, 11, '#c5c5cc')}`;
  // predné stĺpy
  for (const x of [112, 268]) {
    s += `<rect x="${x}" y="214" width="20" height="160" fill="url(#acol)"/>`;
    for (let k = 1; k < 5; k++) s += `<line x1="${x + k * 4}" y1="222" x2="${x + k * 4}" y2="366" stroke="#d9d4cf" stroke-width=".8"/>`;
    s += `<rect x="${x - 4}" y="214" width="28" height="7" fill="#fff" stroke="url(#ag1)" stroke-width="1.2"/><rect x="${x - 4}" y="366" width="28" height="9" fill="#fff" stroke="url(#ag1)" stroke-width="1.2"/>`;
    s += roseVine(r, x + 10, 366, x + 10, 222, 11, 4.2);
  }
  // schody
  s += `<rect x="92" y="374" width="216" height="8" fill="#fff" stroke="url(#ag1)" stroke-width="1"/><rect x="82" y="382" width="236" height="8" fill="#fcf9f7" stroke="url(#ag1)" stroke-width="1"/><rect x="70" y="390" width="260" height="10" fill="#f8f2ef" stroke="url(#ag1)" stroke-width="1"/>`;
  return svg(s, AV);
}
function baluster(x, y, h) {
  return `<path d="M${x - 2.5} ${y} h5 c0 4 -2.5 6 -2.5 9 c0 4 3.5 ${h * 0.25} 3.5 ${h * 0.45} c0 ${h * 0.2} -3 ${h * 0.25} -3 ${h * 0.4} h-1 c0 -${h * 0.15} -3 -${h * 0.2} -3 -${h * 0.4} c0 -${h * 0.2} 3.5 -${h * 0.25} 3.5 -${h * 0.45} c0 -3 -2.5 -5 -2.5 -9z" fill="#fff" stroke="#d8cfcb" stroke-width=".6"/>`;
}
function smallUrn(x, y, r) {
  let s = `<path d="M${x - 9} ${y} h18 c0 9 -4 13 -7 15 v4 h-4 v-4 c-3 -2 -7 -6 -7 -15z" fill="#c9c9cf"/>`;
  for (let i = 0; i < 5; i++) { const [c, d] = ROSES[i % 4]; const ax = x - 7 + i * 3.5, ay = y - 4 - (i % 2) * 4; s += leaf(ax, ay, r() * 6.28, 6, 2.4, '#5b8766') + rose(ax, ay, 3.2, c, d); }
  return s;
}
function altRail() {
  const r = rng(12);
  let s = `<defs>${goldDefs('ag2')}</defs>`;
  for (let x = 74; x <= 326; x += 10) s += baluster(x, 346, 34);
  s += `<rect x="58" y="338" width="284" height="9" rx="1" fill="#fff" stroke="#e0d6d2"/><rect x="58" y="380" width="284" height="10" fill="#fff" stroke="#e0d6d2"/><line x1="58" y1="339" x2="342" y2="339" stroke="url(#ag2)" stroke-width="1.4"/>`;
  for (const x of [48, 334, 190]) {
    const w = x === 190 ? 20 : 18;
    if (x === 190) continue;
    s += `<rect x="${x}" y="304" width="${w}" height="92" fill="#fff" stroke="#e0d6d2"/>`;
    for (let k = 0; k < 4; k++) s += `<line x1="${x}" y1="${310 + k * 5}" x2="${x + w}" y2="${310 + k * 5}" stroke="url(#ag2)" stroke-width="1.2"/>`;
    s += `<rect x="${x - 3}" y="300" width="${w + 6}" height="5" fill="url(#ag2)"/>` + smallUrn(x + w / 2, 284, r);
  }
  // girlandy na zábradlí
  for (const [a, b] of [[66, 196], [204, 334]]) {
    s += `<path d="M${a} 340 Q${(a + b) / 2} 372 ${b} 340" fill="none" stroke="#5b8766" stroke-width="1"/>`;
    for (let i = 0; i <= 9; i++) { const t = i / 9, x = a + (b - a) * t, y = 340 + 64 * t * (1 - t); const [c, d] = ROSES[(i + 1) % 4]; s += leaf(x, y, r() * 6.28, 7, 2.6, '#6f9a76') + (i % 2 ? rose(x, y, 3.4, c, d) : ''); }
  }
  s += roseVine(r, 176, 338, 224, 338, 6, 4.8);
  return svg(s, AV);
}
function urn(x, r) {
  let s = `<rect x="${x}" y="300" width="58" height="100" fill="#fbf9f8" stroke="url(#ag3)" stroke-width="1.6"/>`;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) s += `<path d="M${x + 7 + i * 11} ${310 + j * 11} l4 4 l-4 4 l-4 -4z" fill="none" stroke="#cfc8c6" stroke-width=".8"/>`;
  s += `<path d="M${x + 4} 286 h50 v14 h-50z" fill="#fff" stroke="url(#ag3)" stroke-width="1.2"/>${heart(x + 29, 293, 7, '#d9c5bf')}`;
  s += `<path d="M${x + 4} 240 h50 c0 22 -10 32 -18 37 v9 h-14 v-9 c-8 -5 -18 -15 -18 -37z" fill="#c9c9cf"/><path d="M${x + 4} 240 h50" stroke="#9e9ea6" stroke-width="2.4"/><path d="M${x + 12} 252 c4 10 10 16 18 18" stroke="#e4e4e8" stroke-width="2" fill="none"/>`;
  for (let i = 0; i < 16; i++) {
    const [c, d] = ROSES[Math.floor(r() * ROSES.length)];
    const ax = x + 6 + r() * 46, ay = 212 + r() * 28;
    s += leaf(ax, ay, r() * 6.28, 10, 3.6, '#5b8766') + rose(ax, ay, 5.5 + r() * 3, c, d);
  }
  // brečtan
  for (let k = 0; k < 2; k++) { const sx = x + (k ? 48 : 8); for (let i = 0; i < 7; i++) s += leaf(sx + Math.sin(i) * 4, 244 + i * 9, k ? 0.9 : 2.2, 8, 3.2, i % 2 ? '#4f7d5c' : '#7aa283'); }
  return s;
}
function altUrns() {
  const r = rng(21);
  return svg(`<defs>${goldDefs('ag3')}</defs>${urn(0, r)}${urn(342, r)}`, AV);
}
function altBushes() {
  const r = rng(26);
  let s = '';
  for (const [cx, dir] of [[36, 1], [364, -1]]) {
    for (let i = 0; i < 60; i++) { const a = Math.PI + r() * Math.PI, d = Math.sqrt(r()) * 46; s += leaf(cx + Math.cos(a) * d * 1.3, 404 + Math.sin(a) * d, r() * 6.28, 11, 4, ['#4f7d5c', '#6f9a76', '#3f6b4e', '#8fb393'][i % 4]); }
    for (let i = 0; i < 14; i++) { const a = Math.PI + 0.2 + r() * 2.7, d = 10 + r() * 34; const [c, k] = ROSES[Math.floor(r() * 4)]; s += rose(cx + Math.cos(a) * d * 1.3, 404 + Math.sin(a) * d, 5 + r() * 3, c, k); }
  }
  // lupene na chodníku
  for (let i = 0; i < 26; i++) s += `<ellipse cx="${f1(120 + r() * 160)}" cy="${f1(386 + r() * 12)}" rx="${f1(2 + r() * 1.5)}" ry="1.3" transform="rotate(${f1(r() * 180)} 0 0)" fill="${['#f2b7c2', '#fff', '#e05a74'][i % 3]}" opacity=".9"/>`;
  return svg(s, AV);
}
function altFront() {
  const r = rng(30);
  let s = `<defs>${goldDefs('ag4')}</defs>`;
  // glycínie a lístie visiace zhora najbližšie ku kamere
  for (const [x, l] of [[14, 110], [44, 80], [74, 56], [386, 116], [356, 86], [326, 60]]) s += wisteria(r, x, 0, l, WIS);
  for (let i = 0; i < 22; i++) { const left = i % 2 === 0, x = left ? r() * 100 : 300 + r() * 100; s += leaf(x, r() * 26, r() * 6.28, 14 + r() * 6, 4.6, i % 4 === 0 ? 'url(#ag4)' : ['#7f9a7a', '#a9bfa8', '#f0d3cf'][i % 3], '#e2c9c3', 0.5); }
  s += `<path d="M0 6 C60 20 120 14 160 2 M400 6 C340 20 280 14 240 2" fill="none" stroke="url(#ag4)" stroke-width="1.4"/>`;
  return svg(s, AV);
}
function altFloor() {
  const r = rng(40);
  let s = `<defs>${goldDefs('ag5')}</defs><rect width="400" height="300" fill="#efd4cd"/><path d="M150 300 L180 0 H220 L250 300Z" fill="#f6e5e0"/>`;
  for (let i = 0; i < 16; i++) s += leaf(20 + r() * 360, 20 + r() * 260, r() * 6.28, 16, 5, 'none', 'url(#ag5)', 0.8);
  return svg(s, '0 0 400 300');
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
    ? [['back', -340, altBack()], ['garden', -290, altGarden()], ['vista', -262, altVista()], ['couple', -228, altCouple()], ['gazebo', -200, altGazebo()], ['rail', -130, altRail()], ['urns', -75, altUrns()], ['bushes', -30, altBushes()]]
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
<div class="pp-hearts" id="hearts" aria-hidden="true"></div>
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

  if (hearts) { const r = rng(2); for (let i = 0; i < 22; i++) { const e = document.createElement('i'); e.style.left = (r() * 100).toFixed(1) + '%'; e.style.animationDelay = (-r() * 9).toFixed(1) + 's'; e.style.animationDuration = (7 + r() * 5).toFixed(1) + 's'; e.style.setProperty('--s', (0.6 + r() * 0.8).toFixed(2)); e.style.setProperty('--c', alt ? ['#e9cf8c', '#f6e6c0', '#f2b7c2'][i % 3] : ['#f2c6d2', '#e7a3b5', '#fff'][i % 3]); hearts.appendChild(e); } }

  // hĺbka, pri ktorej vrstva zmizne skôr, než prejde „cez kameru“
  const fadeAt = P * 0.7;
  function frame(p) {
    let cam, tilt;
    if (alt) {
      // 1) karta sa rozloží (vrstvy sa postavia zo zeme, pohľad sa skloní spredu)
      const u = cl(p, 0, 0.4);
      tilt = 26 * (1 - ease(cl(p, 0, 0.5)));
      L.forEach(({ el, z }, i) => {
        const s = ease(cl(u, 0.03 + i * 0.07, 0.4 + i * 0.07));
        el.dataset.rx = (64 * (1 - s)).toFixed(2);
      });
      // 2) kamera prejde dopredu cez vrstvy
      cam = 170 + 380 * ease(cl(p, 0.42, 0.86));
      const rv = ease(cl(p, 0.78, 0.97));
      reveal.style.opacity = rv.toFixed(3);
      reveal.style.transform = `translateY(${(1 - rv) * 40}px)`;
      scene.style.setProperty('--dim', (rv * 0.55).toFixed(3));
      hearts.style.opacity = (cl(p, 0.3, 0.45) * (1 - rv)).toFixed(3);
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
