// „Pop-up“ pozvánka Slávnosť z vystrihovaného papiera s 3D hĺbkou: strieborno-biela záhradná oslava
// so stanom; vrstvy sa vysunú ako papierové divadlo, rozsvietia sa lampáše, odhrnú sa závesy stanu
// a kamera vojde dnu. Spoločné časti obsahu (mainHtml, inviteBlock) používa aj téma Moderna.
// Všetky ilustrácie sú vlastné vektory (žiadne cudzie obrázky).
import { model, rsvpFields, photo, runtime, esc, br, para, pad, splitTitle, cap, plural, rng, MON } from './common.js';

const P = 900; // perspektíva v px

// ---------------------------------------------------------------- spoločné kresliace pomôcky
export const f1 = (n) => +n.toFixed(1);
export function leaf(x, y, a, L, W, fill, stroke = 'none', sw = 0.8) {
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
export const svg = (inner, vb = '0 0 300 400', cls = '') => `<svg class="${cls}" viewBox="${vb}" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${inner}</svg>`;

// ---------------------------------------------------------------- ALTÁNOK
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
  moderna: '<svg class="pp-div" viewBox="0 0 160 24" aria-hidden="true"><circle cx="68" cy="12" r="6" fill="#e8b44c"/><path d="M80 18 a8 8 0 0 1 16 0z" fill="#c8643f"/><path d="M0 12 H56 M108 12 H160" stroke="#4a2f27" stroke-width="1"/></svg>',
  slavnost: '<svg class="pp-div" viewBox="0 0 160 26" aria-hidden="true"><path d="M0 4 Q80 22 160 4" fill="none" stroke="#9aa3ab" stroke-width=".8"/>' + [20, 40, 60, 80, 100, 120, 140].map((x) => { const y = 4 + 18 * 4 * (x / 160) * (1 - x / 160) * 0.5 + 4; return heart(x, y + 4, 9, x === 80 ? '#d9789a' : '#fff', 'stroke="#c7ccd2" stroke-width=".6"'); }).join('') + '</svg>',
};
function h2(t, script) {
  const [a, b] = splitTitle(t);
  if (!script && !a) return `<h2 class="pp-h2 rv"><span class="scr">${esc(b)}</span></h2>`;
  return `<h2 class="pp-h2 rv"><span class="scr">${esc(script || a)}</span>${esc(script ? t : b)}</h2>`;
}
export function mainHtml(M, k) {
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
<div class="gal" id="gal" tabindex="0" aria-label="Galéria, posúvajte do strán">${M.photos.map((p, i) => `<div class="ga">${photo(p, i, k === 'moderna' ? { top: ['#f2ebdd', '#f1d98b', '#e8c3b5'], bottom: ['#c8643f', '#6f7a4c', '#4a2f27'], figure: '#4a2f27', vb: '300 400', id: 'ppg' } : { top: ['#dfe4e8', '#f3e3e6', '#e8ece9'], bottom: ['#d9789a', '#3f8a6c', '#9aa3ab'], figure: '#3d4149', vb: '300 400', id: 'ppg' })}${p.caption ? `<span>${esc(p.caption)}</span>` : ''}</div>`).join('')}</div>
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
export const inviteBlock = (M) => `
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

  const layers = [['back', -320, slBack()], ['tree', -290, slTree()], ['tent', -230, slTent()], ['arch', -160, slArch()], ['props', -80, slProps()], ['front', 0, slFront()]];

  const tentText = `<div class="pp-door"><p class="dk">Vitajte</p><p class="dn">${esc(M.a)}<small>&amp;</small>${esc(M.b)}</p>${M.dp ? `<p class="dd">${pad(M.dp.d)} · ${pad(M.dp.m)} · ${M.dp.y}</p>` : ''}</div>
<div class="pp-cur l" id="cl">${slCurtain('l')}</div><div class="pp-cur r" id="cr">${slCurtain('r')}</div>`;

  root.innerHTML = `
<button class="mbtn" id="mbtn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i></button>
<nav class="menu" id="menu" aria-label="Sekcie">${M.navHtml}</nav>
<div class="pp-intro" id="intro">
<div class="pp-scene" id="scene">
<div class="pp-cam"><div class="pp-world" id="world">
<div class="pp-floor" id="floor">${slFloor()}</div>
${layers.map(([n, z, s]) => `<div class="pp-l pp-${n}" data-z="${z}">${s}${n === 'tent' ? tentText : ''}</div>`).join('')}
</div></div>
<div class="pp-hearts" id="hearts" aria-hidden="true"></div>
<div class="pp-reveal" id="reveal"><div class="pp-glowtext">${inviteBlock(M)}</div></div>
<button class="pp-open" id="opener" type="button">Vstúpiť na oslavu</button>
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
    world.style.transform = `translateZ(${cam.toFixed(1)}px) rotateX(${tilt.toFixed(2)}deg)`;
    L.forEach(({ el, z }) => {
      const eff = z + cam;
      el.style.opacity = (cl(fadeAt + 120 - eff, 0, 120) * +(el.dataset.op ?? 1)).toFixed(3);
      el.style.visibility = eff > fadeAt + 120 ? 'hidden' : '';
      el.style.transform = `translateZ(${z}px) translateY(${el.dataset.ty || 0}%)`;
      el.style.clipPath = `inset(-60% -30% ${el.dataset.ty || 0}% -30%)`;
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

export const renderSlavnost = (root, d, opts = {}) => run(root, d, opts, 'slavnost');
