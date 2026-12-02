// Motív Akvarel: maľované kvety okolo šesťuholníkovej kartičky, tlmená šalviová a púdrová,
// tenké dvojité rámy a písané písmo. Kvety sú generované ako vektor (žiadne cudzie obrázky).
import { model, rsvpFields, photo, runtime, esc, br, para, pad, splitTitle, cap, plural, rng, MON } from './common.js';

// ---------- akvarelové prvky ----------
const PAL = {
  blush: ['#b8735e', '#f4e1d6', '#e9c6b5', '#c98a73'],
  white: ['#c69c80', '#fbf7f1', '#efe5da', '#cdb8a6'],
  peach: ['#b06c55', '#f0d3c1', '#e2b097', '#c2856a'],
};
const GREENS = ['#7f9a7a', '#5f7d62', '#93ad8c', '#4c6650', '#a3b596', '#6d8a70'];

function art(prefix, seed, ox, oy) {
  const r = rng(seed);
  let defs = '', n = 0;
  const P = (x, y) => `${(x + ox).toFixed(1)} ${(y + oy).toFixed(1)}`;
  const rot = (cx, cy, a) => (x, y) => P(cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a));
  const g = (k, x, y, body) => `<g class="g" style="--k:${k.toFixed(3)};transform-origin:${(x + ox).toFixed(1)}px ${(y + oy).toFixed(1)}px">${body}</g>`;

  const petal = (cx, cy, a, r0, L, W, fill, rim, op) => {
    const p = rot(cx, cy, a), j = (r() - 0.5) * W * 0.5;
    return `<path d="M${p(r0, 0)} C${p(r0 + L * 0.25, -W)} ${p(r0 + L * 0.85, -W * 1.05)} ${p(r0 + L, j)} C${p(r0 + L * 0.95, W * 0.9)} ${p(r0 + L * 0.3, W * 1.05)} ${p(r0, 0)}Z" fill="${fill}" stroke="${rim}" stroke-width=".7" stroke-opacity=".45" opacity="${op}"/>`;
  };
  const leaf = (k, x, y, a, L, W) => {
    const p = rot(x, y, a), c = GREENS[Math.floor(r() * GREENS.length)], bend = (r() - 0.5) * W;
    const body = `<path d="M${p(0, 0)} C${p(L * 0.3, -W + bend)} ${p(L * 0.7, -W + bend)} ${p(L, bend * 0.3)} C${p(L * 0.7, W + bend)} ${p(L * 0.3, W + bend)} ${p(0, 0)}Z" fill="${c}" opacity=".78"/>
<path d="M${p(0, 0)} C${p(L * 0.3, -W + bend)} ${p(L * 0.7, -W + bend)} ${p(L, bend * 0.3)}Z" fill="#33473a" opacity=".16"/>
<path d="M${p(0, 0)} Q${p(L * 0.5, bend * 0.6)} ${p(L * 0.95, bend * 0.3)}" fill="none" stroke="#eef0e6" stroke-width=".7" opacity=".5"/>`;
    return g(k, x, y, body);
  };
  const twig = (k, x, y, a, L) => {
    const p = rot(x, y, a);
    let s = `<path d="M${p(0, 0)} Q${p(L * 0.5, L * 0.08)} ${p(L, 0)}" fill="none" stroke="#7d6c58" stroke-width="1.1" opacity=".7"/>`;
    for (let i = 1; i <= 4; i++) {
      const t = i / 5, side = i % 2 ? 1 : -1, lx = L * t, la = a + side * 0.7;
      const q = rot(x + Math.cos(a) * lx, y + Math.sin(a) * lx, la), ll = L * 0.22, ww = ll * 0.32;
      s += `<path d="M${q(0, 0)} C${q(ll * 0.3, -ww)} ${q(ll * 0.7, -ww)} ${q(ll, 0)} C${q(ll * 0.7, ww)} ${q(ll * 0.3, ww)} ${q(0, 0)}Z" fill="${GREENS[(i + seed) % GREENS.length]}" opacity=".8"/>`;
    }
    const tp = rot(x, y, a);
    s += `<ellipse cx="${tp(L, 0).split(' ')[0]}" cy="${tp(L, 0).split(' ')[1]}" rx="3.2" ry="4.4" fill="#e3b3a2" opacity=".85"/>`;
    return g(k, x, y, s);
  };
  const flower = (k, cx, cy, R, pal) => {
    const id = `${prefix}f${n++}`;
    const [c0, c1, c2, c3] = PAL[pal];
    defs += `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${cx + ox}" cy="${cy + oy}" r="${R}"><stop offset="0" stop-color="${c0}"/><stop offset=".32" stop-color="${c1}"/><stop offset=".78" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></radialGradient>`;
    let s = `<circle cx="${cx + ox}" cy="${cy + oy}" r="${(R * 0.78).toFixed(1)}" fill="${c1}" class="base"/>`;
    const rings = [[8, 0.14, 0.9, 0.42, 0.8], [7, 0.1, 0.74, 0.38, 0.84], [6, 0.06, 0.54, 0.32, 0.88], [5, 0.03, 0.36, 0.26, 0.92], [4, 0.02, 0.22, 0.2, 0.95]];
    rings.forEach(([cnt, r0, L, W, op], ri) => {
      const off = r() * 6.28;
      for (let i = 0; i < cnt; i++) {
        const a = off + (i / cnt) * Math.PI * 2 + (r() - 0.5) * 0.4;
        s += petal(cx, cy, a, R * r0, R * L * (0.85 + r() * 0.3), R * W * (0.85 + r() * 0.3), `url(#${id})`, c3, op - ri * 0.02);
      }
    });
    s += `<circle cx="${cx + ox}" cy="${cy + oy}" r="${(R * 0.1).toFixed(1)}" fill="#d9c98f" opacity=".75"/>`;
    for (let i = 0; i < 11; i++) { const a = r() * 6.28, d = R * (0.06 + r() * 0.1); s += `<circle cx="${(cx + ox + Math.cos(a) * d).toFixed(1)}" cy="${(cy + oy + Math.sin(a) * d).toFixed(1)}" r="${(R * 0.022 + r() * 0.8).toFixed(1)}" fill="#4a3530" opacity=".8"/>`; }
    return g(k, cx, cy, s);
  };
  const bud = (k, x, y, a, L) => {
    const p = rot(x, y, a), W = L * 0.42;
    const s = `<path d="M${p(0, 0)} C${p(L * 0.2, -W)} ${p(L * 0.8, -W * 0.8)} ${p(L, 0)} C${p(L * 0.8, W * 0.8)} ${p(L * 0.2, W)} ${p(0, 0)}Z" fill="#ecc6b6" opacity=".9"/>
<path d="M${p(L * 0.15, 0)} C${p(L * 0.4, -W * 0.7)} ${p(L * 0.8, -W * 0.5)} ${p(L, 0)}" fill="none" stroke="#c98a73" stroke-width=".8" opacity=".6"/>
<path d="M${p(-2, 0)} C${p(L * 0.15, -W * 1.1)} ${p(L * 0.35, -W * 0.6)} ${p(L * 0.5, -W * 0.3)} L${p(L * 0.1, 0)} L${p(L * 0.5, W * 0.3)} C${p(L * 0.35, W * 0.6)} ${p(L * 0.15, W * 1.1)} ${p(-2, 0)}Z" fill="#6d8a70" opacity=".85"/>`;
    return g(k, x, y, s);
  };
  const lilac = (k, cx, cy, R) => {
    let s = '';
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28 + r(); s += `<ellipse cx="${(cx + ox + Math.cos(a) * R * 0.5).toFixed(1)}" cy="${(cy + oy + Math.sin(a) * R * 0.5).toFixed(1)}" rx="${(R * 0.55).toFixed(1)}" ry="${(R * 0.42).toFixed(1)}" transform="rotate(${(a * 57.3).toFixed(0)} ${(cx + ox + Math.cos(a) * R * 0.5).toFixed(1)} ${(cy + oy + Math.sin(a) * R * 0.5).toFixed(1)})" fill="#c6b2d4" stroke="#9f86b3" stroke-width=".6" stroke-opacity=".5" opacity=".75"/>`; }
    s += `<circle cx="${cx + ox}" cy="${cy + oy}" r="${(R * 0.22).toFixed(1)}" fill="#3f3046" opacity=".85"/>`;
    return g(k, cx, cy, s);
  };
  return { leaf, twig, flower, bud, lilac, defs: () => defs, r };
}

// kytica okolo šesťuholníka: súradnice so stredom v 0,0 (viewBox 400 × 520)
function bouquetSvg() {
  const A = art('akb', 5, 200, 260);
  const parts = [];
  // listy (rastú od stredu von)
  [[-80, -100, -2.3, 78, 15], [-60, -120, -1.9, 70, 13], [-110, -60, -2.8, 72, 14], [-120, -30, 3.0, 60, 13], [-90, -40, 2.6, 66, 12],
    [60, -110, -1.2, 64, 12], [90, 0, 0.1, 74, 15], [100, 30, 0.6, 66, 13], [95, 70, 0.3, 70, 14], [80, 90, 1.1, 60, 12],
    [-100, 110, 2.5, 66, 13], [-80, 125, 2.0, 60, 12], [40, 120, 1.3, 58, 11], [-20, 140, 1.8, 52, 10], [-95, 60, 2.9, 54, 11], [70, -80, -0.6, 60, 12]]
    .forEach(([x, y, a, L, W], i) => parts.push(A.leaf(0.06 + i * 0.012, x, y, a, L, W)));
  parts.push(A.twig(0.18, 30, -140, -1.35, 90), A.twig(0.2, -20, 140, 1.75, 85), A.twig(0.22, 100, -40, -0.35, 70), A.twig(0.24, -105, 20, 3.3, 60));
  // kvety
  parts.push(A.lilac(0.3, 55, -118, 13), A.lilac(0.32, 72, -100, 10), A.lilac(0.34, -30, 160, 11));
  parts.push(A.bud(0.3, -70, -120, -2.0, 30), A.bud(0.33, 108, 95, 0.9, 26), A.bud(0.35, -118, 125, 2.4, 24));
  parts.push(A.flower(0.36, -124, -80, 58, 'white'), A.flower(0.4, -88, -140, 32, 'blush'), A.flower(0.44, -150, -20, 26, 'peach'));
  parts.push(A.flower(0.42, 126, 34, 52, 'blush'), A.flower(0.46, 116, 106, 32, 'peach'), A.flower(0.5, 84, -142, 22, 'white'));
  parts.push(A.flower(0.48, -126, 104, 42, 'white'), A.flower(0.52, -98, 150, 22, 'blush'));
  return `<svg class="ak-bq" viewBox="0 0 400 520" aria-hidden="true"><defs>${A.defs()}</defs>${parts.join('')}</svg>`;
}

// rohová kytica pre obsah (roh vpravo hore, zrkadlí sa cez CSS)
function cornerSvg(seed) {
  const A = art('akc' + seed, seed, 0, 0);
  const p = [];
  [[200, 0, 2.5, 90, 16], [200, 20, 2.9, 80, 14], [170, 0, 2.1, 70, 13], [200, 60, 3.3, 64, 12], [150, 10, 2.6, 60, 11], [190, 80, 2.7, 56, 11], [120, 0, 2.3, 54, 10]]
    .forEach(([x, y, a, L, W], i) => p.push(A.leaf(i * 0.04, x, y, a, L, W)));
  p.push(A.twig(0.2, 160, 40, 2.4, 80), A.lilac(0.4, 110, 40, 11), A.bud(0.4, 140, 90, 2.0, 24));
  p.push(A.flower(0.45, 168, 42, 40, 'white'), A.flower(0.55, 130, 70, 24, 'blush'), A.flower(0.6, 192, 100, 22, 'peach'));
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs>${A.defs()}</defs>${p.join('')}</svg>`;
}
const SPRIG = '<svg class="ak-sprig" viewBox="0 0 120 20" aria-hidden="true"><path d="M2 10 H118" stroke="#9aa597" stroke-width=".8"/><g fill="#8fa88a" opacity=".8"><path d="M60 10 c-6-8-14-8-18-6 c6 2 12 6 18 6z"/><path d="M60 10 c6-8 14-8 18-6 c-6 2-12 6-18 6z"/><path d="M60 10 c-6 8-14 8-18 6 c6-2 12-6 18-6z"/><path d="M60 10 c6 8 14 8 18 6 c-6-2-12-6-18-6z"/></g><circle cx="60" cy="10" r="2.4" fill="#e3b3a2"/></svg>';
const h2 = (t, script) => {
  const [a, b] = splitTitle(t);
  if (!script && !a) return `<h2 class="ak-h2 rv"><span class="scr">${esc(b)}</span></h2>`;
  return `<h2 class="ak-h2 rv"><span class="scr">${esc(script || a)}</span>${esc(script ? t : b)}</h2>`;
};

export function renderAkvarel(root, d, opts = {}) {
  const M = model(d);
  const R = runtime(root, opts);
  root.classList.add('t-akvarel', 'js');
  const card = (c) => `<div class="ak-card rv">${c.title ? `<h3>${esc(c.title)}</h3>` : ''}${c.subtitle ? `<p class="k">${esc(c.subtitle)}</p>` : ''}${c.text ? `<p>${para(c.text)}</p>` : ''}</div>`;
  const corners = (s1, s2) => `<div class="ak-corner tr rv">${cornerSvg(s1)}</div><div class="ak-corner bl rv">${cornerSvg(s2)}</div>`;

  root.innerHTML = `
<button class="mbtn" id="mbtn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i></button>
<nav class="menu" id="menu" aria-label="Sekcie">${M.navHtml}</nav>

<div class="ak-intro" id="intro">
<div class="ak-scene" id="scene">
<svg class="ak-shadow" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><filter id="akblur"><feGaussianBlur stdDeviation="14"/></filter></defs><g filter="url(#akblur)" fill="#4b4a40"><path d="M-40 60 C40 90 90 150 120 230 C70 200 10 150 -40 60Z"/><path d="M-30 180 C30 190 80 230 100 290 C50 270 0 240 -30 180Z"/><path d="M-20 300 C20 300 60 330 70 370 C30 360 0 340 -20 300Z"/><path d="M440 520 C380 540 330 600 310 680 C360 650 410 600 440 520Z"/><path d="M430 640 C380 650 340 690 330 740 C370 720 410 690 430 640Z"/><path d="M110 220 L300 760" stroke="#4b4a40" stroke-width="6" fill="none"/></g></svg>
<div class="ak-comp" id="comp">
${bouquetSvg()}
<div class="ak-hex" id="hex">
<svg class="line" viewBox="0 0 190 300" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M95 10 L180 50 V250 L95 290 L10 250 V50 Z"/></svg>
<div class="in">
<p class="h1">pozvánka na</p>
<p class="h2">Svadbu</p>
<p class="nm w1">${esc(M.a)}</p>
<p class="and w2">a</p>
<p class="nm w3">${esc(M.b)}</p>
${M.dp ? `<p class="dt">${pad(M.dp.d)} . ${pad(M.dp.m)} . ${String(M.dp.y).slice(2)}</p>` : ''}
</div>
</div>
</div>
<button class="ak-open" id="opener" type="button">Otvoriť pozvánku</button>
<div class="ak-cue" id="cue" aria-hidden="true">Posuňte nižšie<i></i></div>
</div>
</div>

<main class="ak-main">
<section class="ak-sec" id="pozvanka"><div class="col">
<div class="ak-frame ak-invite">
${corners(21, 22)}
<div class="ak-body c rv">
<p class="ak-kick">${esc(M.inviteLines[0] || 'S láskou Vás pozývame')}</p>
<p class="ak-names"><span>${esc(M.a)}</span><small>a</small><span>${esc(M.b)}</span></p>
${M.inviteLines[1] ? `<p class="ak-kick">${esc(M.inviteLines[1])}</p>` : '<p class="ak-kick">na našu svadobnú oslavu</p>'}
${M.dp ? `<p class="ak-date">${esc(cap(M.dayName))}, ${M.dp.d}. ${esc(MON[M.dp.m - 1])} ${M.dp.y}</p>` : ''}
${M.time ? `<p class="ak-small">o ${esc(M.time)}</p>` : ''}
${M.place ? `<p class="ak-placeb">${esc(M.place)}</p>` : ''}
${M.placeLabel ? `<p class="ak-small">${esc(M.placeLabel)}</p>` : ''}
<p class="ak-follow">tešíme sa na Vás</p>
</div>
</div>
</div></section>

${M.showStory ? `<section class="ak-sec alt" id="pribeh"><div class="col">
${h2(M.st.title)}
${SPRIG}
${M.st.text ? `<p class="lead c rv">${para(M.st.text)}</p>` : ''}
${M.stItems.length ? `<ol class="ak-story">${M.stItems.map((s) => `<li class="rv"><b>${esc(s.year)}</b><p>${br(s.text)}</p></li>`).join('')}</ol>` : ''}
</div></section>` : ''}

${M.wed ? `<section class="ak-sec c"><div class="col">
<h2 class="ak-h2 rv"><span class="scr">do svadby</span>zostáva</h2>
<div class="ak-cd rv" id="cd"></div>
</div></section>` : ''}

<section class="ak-sec alt" id="rsvp"><div class="col">
<h2 class="ak-h2 c rv"><span class="scr">prídete?</span>Potvrdenie účasti</h2>
<p class="lead c rv">${M.deadlineText}</p>
<div class="ak-frame ak-formwrap rv">
${corners(31, 32)}
<div class="ak-form">
<form id="f" novalidate>
<h3>${esc(M.rv.question || 'Zúčastníte sa?')}</h3>
${M.dp ? `<p class="when">${cap(M.dayName)} ${M.dateLong}</p>` : ''}
${rsvpFields(M)}
<button class="send" type="submit">Odoslať odpoveď</button>
<div class="msg" id="msg" role="alert"></div>
</form>
<div class="thanks" id="ok" role="status"></div>
</div>
</div>
</div></section>

${M.showSchedule ? `<section class="ak-sec c" id="program"><div class="col">
${h2(M.sc.title, 'priebeh dňa')}
${SPRIG}
<ol class="ak-tl">${M.items.map((s) => `<li class="rv"><b>${esc(s.time)}</b><span>${esc(s.title)}</span></li>`).join('')}</ol>
${M.sc.note ? `<p class="lead c rv">${br(M.sc.note)}</p>` : ''}
</div></section>` : ''}

${M.sections.map((s, n) => `<section class="ak-sec c${n % 2 ? '' : ' alt'}" id="s-${s.i}"><div class="col">
${h2(s.title)}
${SPRIG}
${s.text ? `<p class="lead rv">${para(s.text)}</p>` : ''}
${s.cards.length ? `<div class="ak-cards">${s.cards.map(card).join('')}</div>` : ''}
</div></section>`).join('')}

${M.showGallery ? `<section class="ak-sec c" id="fotky"><div class="col">
${h2(M.ga.title)}
${SPRIG}
${M.ga.text ? `<p class="lead rv">${para(M.ga.text)}</p>` : ''}
<div class="gal" id="gal" tabindex="0" aria-label="Galéria, posúvajte do strán">${M.photos.map((p, i) => `<div class="ga">${photo(p, i, { top: ['#eeeae2', '#f1e2da', '#e4e8df'], bottom: ['#8fa88a', '#d9a48e', '#9aa597'], figure: '#56625a', vb: '300 420', id: 'akg' })}${p.caption ? `<span>${esc(p.caption)}</span>` : ''}</div>`).join('')}</div>
<div class="gnav"><button type="button" id="gp" aria-label="Predchádzajúca fotka">&#8592;</button><button type="button" id="gn" aria-label="Ďalšia fotka">&#8594;</button></div>
</div></section>` : ''}

<footer class="ak-sec ak-foot c" id="kontakt"><div class="col">
<div class="ak-frame">
${corners(41, 42)}
<div class="ak-body">
<h2 class="ak-h2 rv"><span class="scr">${esc(M.co.title || 'Tešíme sa na Vás')}</span>${esc(M.a)} &amp; ${esc(M.b)}</h2>
${M.co.text ? `<p class="rv">${para(M.co.text)}</p>` : ''}
${M.co.footnote ? `<p class="rv">${br(M.co.footnote)}</p>` : ''}
</div>
</div>
<small>Pozvánka od <a href="/" style="color:inherit">ÁNO, prídem</a></small>
</div></footer>
</main>`;

  const { $, reduce } = R;
  const intro = $('intro'), scene = $('scene'), comp = $('comp'), hex = $('hex'), opener = $('opener'), cue = $('cue'), mbtn = $('mbtn');
  const cl = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

  function paint(p) {
    // 1) kartička sa vynorí a nakreslí sa jej rámik
    const h = ease(cl(p, 0, 0.14));
    hex.style.opacity = (0.25 + h * 0.75).toFixed(3);
    hex.style.transform = `translate(-50%, -50%) translateY(${(1 - h) * 14}px) scale(${0.94 + h * 0.06 + ease(cl(p, 0.6, 0.95)) * 0.06})`;
    scene.style.setProperty('--ln', ease(cl(p, 0.04, 0.24)).toFixed(3));
    // 2) kvety sa rozvinú (každý so svojím oneskorením --k)
    scene.style.setProperty('--akb', (cl(p, 0.08, 0.62) * 1.05).toFixed(3));
    // 3) mená sa napíšu
    scene.style.setProperty('--w', cl(p, 0.3, 0.62).toFixed(3));
    // 4) celá kompozícia sa jemne priblíži
    const z = ease(cl(p, 0.6, 0.96));
    comp.style.transform = `translate(-50%, -50%) scale(${1 + z * 0.12})`;
    scene.style.setProperty('--sh', (0.5 + z * 0.5).toFixed(3));
    opener.style.opacity = 1 - cl(p, 0, 0.06);
    opener.style.pointerEvents = p > 0.04 ? 'none' : '';
    cue.style.opacity = 1 - cl(p, 0, 0.06);
    mbtn.classList.toggle('show', p > 0.95);
  }
  R.on(opener, 'click', () => R.glide(intro.offsetTop + intro.offsetHeight - innerHeight, 6000));

  R.countdown(M, (Dd, Hh, Mi) => {
    $('cd').innerHTML = [[Dd, 'deň', 'dni', 'dní'], [Hh, 'hodina', 'hodiny', 'hodín'], [Mi, 'minúta', 'minúty', 'minút']]
      .map(([v, a, b, c]) => `<div class="hx"><b>${v}</b><span>${plural(v, a, b, c)}</span></div>`).join('');
  }, () => { $('cd').innerHTML = '<div class="hx wide"><b>Už sme svoji</b></div>'; });

  R.reveal('.rv');
  R.onScroll(() => {
    if (reduce) paint(1); else { const r = intro.getBoundingClientRect(); paint(cl(-r.top, 0, intro.offsetHeight - innerHeight)); }
  });

  R.menu({ delay: 0.1 });
  R.gallery(0.7);
  R.rsvp(M, (yes, first, r) => `<div class="scr">${yes ? 'ďakujeme' : 'škoda'}</div><h3>${first}</h3><p class="lead">${R.thanksText(M, yes, r)}</p>`);

  return R.cleanup(() => root.classList.remove('t-akvarel', 'js'));
}
