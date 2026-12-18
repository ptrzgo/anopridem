// Motív Moderna: koláž z abstraktných papierových tvarov (slnko, oblúk, pruhy, organické listy)
// v teplých moderných farbách. Tvary sa pri posúvaní poskladajú zo strán, potom kamera preletí
// oknom oblúka k slnku a objaví sa výrazná typografia s menami.
import { model, runtime, esc, pad, plural, rng } from './common.js';
import { mainHtml, inviteBlock, svg, f1 } from './popup.js';

const C = { cream: '#f2ebdd', choc: '#4a2f27', butter: '#f1d98b', mustard: '#e8b44c', terra: '#c8643f', olive: '#6f7a4c', sage: '#a7b08f', blush: '#e8c3b5' };

// organický „vystrihnutý“ list s lalokmi (inšpirácia papierovými koláži)
function lobe(x, y, a, len, w, n, fill, seed) {
  const r = rng(seed), c = Math.cos(a), s = Math.sin(a), N = 46;
  const p = (u, v) => `${f1(x + u * c - v * s)} ${f1(y + u * s + v * c)}`;
  const L = [], R = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, base = Math.sin(Math.PI * t) ** 0.8 * w;
    const lob = 0.55 + 0.45 * Math.abs(Math.sin(n * Math.PI * t + 0.3));
    const lobR = 0.55 + 0.45 * Math.abs(Math.sin(n * Math.PI * t + 1.7));
    const bend = Math.sin(t * 2.2) * w * 0.35;
    L.push(p(t * len, bend - base * lob * (0.9 + r() * 0.15)));
    R.push(p(t * len, bend + base * lobR * (0.9 + r() * 0.15)));
  }
  return `<path d="M${L.join(' L')} L${R.reverse().join(' L')}Z" fill="${fill}"/>`;
}
function blob(cx, cy, rad, fill, seed, k = 0.22) {
  const r = rng(seed), N = 9, pts = [];
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2, d = rad * (1 - k + r() * k * 2); pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d]); }
  let d = '';
  for (let i = 0; i < N; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % N], mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    d += i === 0 ? `M${f1((pts[N - 1][0] + x0) / 2)} ${f1((pts[N - 1][1] + y0) / 2)} ` : '';
    d += `Q${f1(x0)} ${f1(y0)} ${f1(mx)} ${f1(my)} `;
  }
  return `<path d="${d}Z" fill="${fill}"/>`;
}
const grain = (id, op = 0.18) => `<filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .25 0 0 0 0 .18 0 0 0 0 .12 0 0 0 ${op} 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;

function sun() {
  return svg(`<defs>${grain('mg0')}</defs><circle cx="150" cy="178" r="96" fill="${C.butter}"/><circle cx="150" cy="178" r="96" filter="url(#mg0)"/>
<circle cx="150" cy="178" r="112" fill="none" stroke="${C.choc}" stroke-width="1"/>
${Array.from({ length: 13 }, (_, i) => `<line x1="${54 + i * 16}" y1="300" x2="${54 + i * 16}" y2="312" stroke="${C.choc}" stroke-width="1"/>`).join('')}`);
}
function wall() {
  // terakotová stena s oknom v tvare oblúka (stena presahuje celú obrazovku)
  const win = 'M68 348 V178 A82 82 0 0 1 232 178 V348 Z';
  return svg(`<defs>${grain('mg1', 0.22)}</defs>
<path fill-rule="evenodd" d="M-600 -700 H900 V1100 H-600Z ${win}" fill="${C.terra}"/>
<path fill-rule="evenodd" d="M-600 -700 H900 V1100 H-600Z ${win}" filter="url(#mg1)"/>
<path d="M76 348 V178 A74 74 0 0 1 224 178 V348" fill="none" stroke="${C.cream}" stroke-width="1.4"/>
<rect x="58" y="348" width="184" height="12" fill="${C.choc}"/>`);
}
function stripes() {
  const panel = (x, w, c1, c2) => {
    let s = `<path d="M${x} 380 V${80 + w / 2} A${w / 2} ${w / 2} 0 0 1 ${x + w} ${80 + w / 2} V380Z" fill="${c1}"/>`;
    for (let k = 1; k < 6; k += 2) s += `<rect x="${x + (k * w) / 6}" y="60" width="${w / 6}" height="330" fill="${c2}" clip-path="url(#mcl${x < 150 ? 'a' : 'b'})"/>`;
    return s;
  };
  return svg(`<defs><clipPath id="mcla"><path d="M-46 380 V${80 + 43} A43 43 0 0 1 40 ${80 + 43} V380Z"/></clipPath><clipPath id="mclb"><path d="M260 380 V${80 + 43} A43 43 0 0 1 346 ${80 + 43} V380Z"/></clipPath></defs>
${panel(-46, 86, C.sage, C.cream)}${panel(260, 86, C.cream, C.blush)}`);
}
function cutouts() {
  return svg(`
${lobe(40, 410, -1.35, 230, 34, 3.2, C.olive, 3)}
${blob(258, 330, 52, C.blush, 7)}
<circle cx="248" cy="92" r="20" fill="${C.choc}"/>
<path d="M2 130 A42 42 0 0 1 86 130Z" fill="${C.mustard}"/>
<path d="M214 236 c10 -14 26 -14 36 0 s26 14 36 0" fill="none" stroke="${C.choc}" stroke-width="2.4" stroke-linecap="round"/>`);
}
function frameArch() {
  return svg(`<path d="M34 404 V160 A116 116 0 0 1 266 160 V404" fill="none" stroke="${C.choc}" stroke-width="2"/>
<circle cx="150" cy="44" r="6" fill="${C.mustard}"/>
<path d="M90 392 c14 -18 30 -18 44 0 s30 18 44 0 s30 -18 44 0" fill="none" stroke="${C.terra}" stroke-width="3" stroke-linecap="round"/>`);
}
function front() {
  return svg(`${lobe(-30, 420, -0.95, 190, 40, 2.6, C.choc, 11)}${lobe(330, 430, -2.2, 210, 44, 3.4, C.olive, 13)}${lobe(330, -30, 2.3, 150, 30, 2.2, C.sage, 17)}${blob(-6, 40, 40, C.mustard, 19, 0.15)}`);
}

export function renderModerna(root, d, opts = {}) {
  const M = model(d);
  const R = runtime(root, opts);
  root.classList.add('t-moderna', 'js', 'pp');
  const layers = [['sun', -440, sun()], ['names', -400, ''], ['wall', -320, wall()], ['stripes', -260, stripes()], ['cut', -190, cutouts()], ['frame', -110, frameArch()], ['front', -20, front()]];
  const namesHtml = `<div class="mo-names"><p>${esc(M.a)}</p><p class="amp">&amp;</p><p>${esc(M.b)}</p>${M.dp ? `<p class="dt">${pad(M.dp.d)} · ${pad(M.dp.m)} · ${M.dp.y}</p>` : ''}</div>`;

  root.innerHTML = `
<button class="mbtn" id="mbtn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i></button>
<nav class="menu" id="menu" aria-label="Sekcie">${M.navHtml}</nav>
<div class="pp-intro" id="intro">
<div class="pp-scene" id="scene">
<div class="pp-cam"><div class="pp-world" id="world">
${layers.map(([n, z, s], i) => `<div class="pp-l mo-${n}" data-z="${z}" data-i="${i}">${n === 'names' ? namesHtml : s}</div>`).join('')}
</div></div>
<div class="pp-reveal" id="reveal"><div class="mo-reveal">${inviteBlock(M)}</div></div>
<button class="pp-open" id="opener" type="button">Otvoriť pozvánku</button>
<div class="pp-cue" id="cue" aria-hidden="true">Posuňte nižšie<i></i></div>
</div>
</div>
<section class="pp-sec pp-inv c" id="pozvanka"><div class="col"><div class="pp-invcard rv">${inviteBlock(M)}</div></div></section>
${mainHtml(M, 'moderna')}`;

  const { $, reduce } = R;
  const intro = $('intro'), world = $('world'), reveal = $('reveal'), opener = $('opener'), cue = $('cue'), mbtn = $('mbtn');
  const L = R.qa('.pp-l').map((el) => ({ el, z: +el.dataset.z, i: +el.dataset.i }));
  const cl = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const out = (t) => 1 - (1 - t) ** 3;
  const fadeAt = 380;

  function frame(p) {
    // 1) koláž sa poskladá: tvary priletia striedavo zľava a sprava
    // 2) kamera preletí oknom oblúka k slnku, 3) objaví sa typografia
    const cam = 780 * ease(cl(p, 0.36, 0.9));
    const ry = -7 * (1 - ease(cl(p, 0, 0.5))) + 3 * Math.sin(cl(p, 0.36, 0.9) * Math.PI);
    world.style.transform = `translateZ(${cam.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg)`;
    const rv = ease(cl(p, 0.84, 0.98));
    L.forEach(({ el, z, i }) => {
      const s = i < 2 ? 1 : out(cl(p, (i - 2) * 0.04, 0.16 + (i - 2) * 0.04));
      const side = i % 2 ? 1 : -1;
      const eff = z + cam;
      el.style.opacity = (s * cl(fadeAt + 120 - eff, 0, 120) * (i === 1 ? 1 - rv : 1)).toFixed(3);
      el.style.visibility = eff > fadeAt + 120 ? 'hidden' : '';
      el.style.transform = `translateZ(${z}px) translateX(${((1 - s) * side * 70).toFixed(1)}%) rotate(${((1 - s) * side * 9).toFixed(2)}deg) scale(${(0.85 + s * 0.15).toFixed(3)})`;
    });
    reveal.style.opacity = rv.toFixed(3);
    reveal.style.transform = `scale(${(1.06 - rv * 0.06).toFixed(3)})`;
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
  return R.cleanup(() => root.classList.remove('t-moderna', 'js', 'pp'));
}
