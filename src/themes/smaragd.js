// Motív Smaragd: smaragdová a slonovinová, zlaté vetvičky kreslené linkou.
import { model, rsvpFields, photo, runtime, esc, br, para, pad, splitTitle, cap, plural, rng, MON_S } from './common.js';

function sprig(n, seed) {
  const r = rng(seed);
  let out = '', i = 0;
  const x0 = 20, y0 = 190, x1 = 150, y1 = 20, cx = 40 + r() * 30, cy = 60 + r() * 20;
  out += `<path pathLength="1" style="--i:${i++}" d="M${x0} ${y0} Q${cx} ${cy} ${x1} ${y1}"/>`;
  for (let k = 0; k < n; k++) {
    const t = 0.18 + k * (0.78 / n) + r() * 0.04, u = 1 - t;
    const px = u * u * x0 + 2 * u * t * cx + t * t * x1, py = u * u * y0 + 2 * u * t * cy + t * t * y1;
    const tx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), ty = 2 * u * (cy - y0) + 2 * t * (y1 - cy), ta = Math.atan2(ty, tx);
    const side = k % 2 ? 1 : -1, a = ta + side * (0.75 + r() * 0.35), L = 24 + r() * 14 - k * 1.2, W = L * 0.32;
    const ex = px + Math.cos(a) * L, ey = py + Math.sin(a) * L, nx = -Math.sin(a) * W, ny = Math.cos(a) * W;
    const m1x = px + Math.cos(a) * L * 0.5, m1y = py + Math.sin(a) * L * 0.5;
    out += `<path pathLength="1" style="--i:${i++}" d="M${px.toFixed(1)} ${py.toFixed(1)} Q${(m1x + nx).toFixed(1)} ${(m1y + ny).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)} Q${(m1x - nx).toFixed(1)} ${(m1y - ny).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}"/>`;
    out += `<path pathLength="1" style="--i:${i++};stroke-width:.7" d="M${px.toFixed(1)} ${py.toFixed(1)} L${(px + Math.cos(a) * L * 0.8).toFixed(1)} ${(py + Math.sin(a) * L * 0.8).toFixed(1)}"/>`;
  }
  for (let k = 0; k < 5; k++) {
    const bx = x1 + (r() - 0.3) * 26, by = y1 + (r() - 0.2) * 26;
    out += `<path pathLength="1" style="--i:${i++}" d="M${x1} ${y1} L${bx.toFixed(1)} ${by.toFixed(1)}" stroke-width=".8"/><circle pathLength="1" style="--i:${i++}" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="2.6"/>`;
  }
  return out;
}
// vetvička ako SVG s triedou, polohou a zrkadlením
const S = (n, seed, style, { flip = false, extra = 'rvd' } = {}) =>
  `<svg class="deco draw ${extra} sprig" style="${style}" viewBox="0 0 170 200" aria-hidden="true"><g class="sway" style="transform-origin:${flip ? '100% 100%' : '0 100%'};animation-delay:${-(seed % 5)}s"><g ${flip ? 'transform="translate(170 200) scale(-1 -1)"' : ''}>${sprig(n, seed)}</g></g></svg>`;
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const h2s = (t) => { const [a, b] = splitTitle(t); return `${a ? `<span class="scr">${esc(a)}</span>` : ''}${esc(cap(b))}`; };

export function renderSmaragd(root, d, opts = {}) {
  const M = model(d);
  const R = runtime(root, opts);
  root.classList.add('t-smaragd', 'js');
  const card = (c) => `<div class="card rv">${c.title ? `<h3>${esc(c.title)}</h3>` : ''}${c.subtitle ? `<p class="k">${esc(c.subtitle)}</p>` : ''}${c.text ? `<p>${para(c.text)}</p>` : ''}</div>`;
  const SPRIGS = [
    (n) => S(6, 23 + n, 'right:-10px;top:24px;width:130px;height:160px'),
    () => `<svg class="deco draw rvd" style="right:-30px;top:40px;width:200px;height:200px;--t:2.8s" viewBox="0 0 200 200" aria-hidden="true"><path pathLength="1" d="M200 20 C150 10 120 60 150 90 C180 120 120 150 90 120 C60 90 110 60 130 100 C150 140 100 190 60 200"/></svg>`,
    (n) => S(6, 31 + n, 'left:-10px;top:30px;width:130px;height:160px', { flip: true }),
  ];

  root.innerHTML = `
<button class="mbtn" id="mbtn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i></button>
<nav class="menu" id="menu" aria-label="Sekcie">${M.navHtml}</nav>

<header class="panel em hero" id="hero">
<svg class="deco draw" id="heroline" style="inset:0;width:100%;height:100%;--t:4s" viewBox="0 0 400 800" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M-10 150 C60 130 110 40 80 10 C50 -20 10 60 70 90 C140 125 170 40 230 20 M420 600 C360 590 330 650 350 700 C370 760 300 790 250 760 C200 730 240 680 290 700 C330 716 320 780 280 810"/></svg>
${S(7, 2, 'left:-10px;top:40px;width:170px;height:200px;--d:600ms', { extra: 'hs' })}
${S(8, 5, 'right:-10px;bottom:60px;width:180px;height:210px;--d:900ms', { flip: true, extra: 'hs' })}
<div class="in-h">
<div class="scr">Budeme sa brať</div>
${M.dp ? `<div class="dt">${pad(M.dp.d)}.${pad(M.dp.m)}.${M.dp.y}</div>` : ''}
<div class="hr"></div>
<h1>${esc(M.a)}<span class="scr">a</span>${esc(M.b)}</h1>
${M.invite ? `<div class="small">${esc(M.inviteLines.join(' '))}</div>` : ''}
</div>
<div class="hint small" aria-hidden="true">Posuňte<i></i></div>
</header>

<section class="panel iv c" id="pozvanka">
${S(6, 9, 'right:-6px;top:30px;width:140px;height:170px')}
<svg class="deco draw rvd" style="left:-20px;bottom:-10px;width:220px;height:110px;--t:2.6s" viewBox="0 0 220 110" aria-hidden="true"><path pathLength="1" d="M0 80 C40 60 70 100 110 90 C160 78 150 30 190 40 C215 46 220 80 200 110"/></svg>
<div class="col">
<div class="small rv">Sobáš a svadobná hostina</div>
<div class="names2 rv d1" style="margin-top:14px">${esc(M.a)}<br>&amp; ${esc(M.b)}</div>
${M.dp ? `<div class="date rv d2">
<svg viewBox="0 0 180 46" aria-hidden="true"><path id="sm-arc" d="M20 44 Q90 0 160 44" fill="none"/><text text-anchor="middle"><textPath href="#sm-arc" startOffset="50%">${cap(M.dayName)}</textPath></text></svg>
<div class="drow"><span>${MON_S[M.dp.m - 1]}</span><b>${M.dp.d}</b><span>${M.dp.y}</span></div>
</div>` : ''}
<div class="place rv">${M.time ? `<div class="small">o ${esc(M.time)}</div><div class="hr" style="margin:18px auto"></div>` : ''}${M.placeLabel ? `<div class="small">${esc(M.placeLabel)}</div>` : ''}${M.place ? `<div class="caps">${esc(M.place)}</div>` : ''}</div>
</div>
</section>

${M.showStory ? `<section class="panel em" id="pribeh">
${S(6, 13, 'right:-14px;top:20px;width:150px;height:180px')}
<div class="col">
<h2 class="c rv">${h2s(M.st.title)}</h2>
${M.st.text ? `<p class="lead c rv d1">${para(M.st.text)}</p>` : ''}
${M.stItems.length ? `<div class="tl2">${M.stItems.map((s, i) => `<div class="mile rv"><span class="n">${ROMAN[i] || i + 1}</span><b>${esc(s.year)}</b><p>${br(s.text)}</p></div>`).join('')}</div>` : ''}
</div>
</section>` : ''}

${M.wed ? `<section class="panel iv c"><div class="col">
<h2 class="rv"><span class="scr">Do svadby</span>zostáva</h2>
<div class="cd rv d1" id="cd"></div>
</div></section>` : ''}

<section class="panel iv" id="rsvp" style="padding-top:20px">
${S(7, 17, 'left:-12px;top:60px;width:150px;height:180px', { flip: true })}
<div class="col">
<h2 class="c rv"><span class="scr">Prídete?</span>Potvrdenie</h2>
<p class="lead c rv d1">${M.deadlineText}</p>
<div class="frame rv d2">
<form id="f" novalidate>
<h3>${esc(M.rv.question || 'Zúčastníte sa?')}</h3>
<p class="lead">${M.dp ? `${cap(M.dayName)} ${M.dateLong}` : ''}</p>
${rsvpFields(M, 'Alergie, odkaz, pesnička')}
<button class="send" type="submit">Odoslať odpoveď</button>
<div class="msg" id="msg" role="alert"></div>
</form>
<div class="thanks" id="ok" role="status"></div>
</div>
</div>
</section>

${M.showSchedule ? `<section class="panel em" id="program"><div class="col">
<h2 class="c rv"><span class="scr">Priebeh dňa</span>${esc(cap(M.sc.title || 'Harmonogram'))}</h2>
<div class="sch" id="sch"><svg class="loop" id="loop" aria-hidden="true"></svg>${M.items.map((s, i) => `<div class="ev ${i % 2 ? 'r' : 'l'}"><span class="dot"></span><div class="t"><b>${esc(s.time)}</b><span>${esc(s.title)}</span></div></div>`).join('')}</div>
${M.sc.note ? `<p class="note rv">${br(M.sc.note)}</p>` : ''}
</div></section>` : ''}

${M.sections.map((s, n) => {
  const em = n % 3 === 1;
  return `<section class="panel ${em ? 'em' : 'iv'} c" id="s-${s.i}">
${SPRIGS[n % 3](n)}
<div class="col">
<h2 class="rv">${h2s(s.title)}</h2>
${s.text ? `<p class="lead rv d1">${para(s.text)}</p>` : ''}
${s.cards.length ? `<div class="cards">${s.cards.map(card).join('')}</div>` : ''}
</div></section>`;
}).join('')}

${M.showGallery ? `<section class="panel iv c" id="fotky" style="padding-top:10px"><div class="col">
<h2 class="rv">${h2s(M.ga.title)}</h2>
${M.ga.text ? `<p class="lead rv d1">${para(M.ga.text)}</p>` : ''}
<div class="gal" id="gal" tabindex="0" aria-label="Galéria, posúvajte do strán">${M.photos.map((p, i) => `<div class="ga">${photo(p, i, { top: ['#2d6b50', '#e9dfcd'], bottom: ['#173d2c', '#c9b48e'], figure: '#102a1e', id: 'smg' })}${p.caption ? `<span>${esc(p.caption)}</span>` : ''}</div>`).join('')}</div>
<div class="gnav"><button type="button" id="gp" aria-label="Predchádzajúca fotka">&#8592;</button><button type="button" id="gn" aria-label="Ďalšia fotka">&#8594;</button></div>
</div></section>` : ''}

<footer class="panel em c foot" id="kontakt">
${S(7, 37, 'left:-10px;top:10px;width:150px;height:180px')}
${S(7, 41, 'right:-10px;bottom:0;width:150px;height:180px', { flip: true })}
<div class="col">
<div class="scr rv">${esc(M.co.title)}</div>
<div class="hr rv"></div>
${M.co.text ? `<p class="rv d1">${para(M.co.text)}</p>` : ''}
${M.co.footnote ? `<p class="rv d1">${br(M.co.footnote)}</p>` : ''}
<small class="rv d2">Pozvánka od <a href="/" style="color:inherit">ÁNO, prídem</a></small>
</div>
</footer>`;

  const { $, reduce } = R;

  // harmonogram so zlatou slučkou
  const sch = $('sch');
  const evs = R.qa('.ev');
  let lp = null, llen = 0;
  if (sch) {
    const loop = $('loop');
    const drawLoop = () => {
      const W = sch.clientWidth, H = sch.clientHeight, cx = W / 2;
      let p = `M${cx} 0`;
      evs.forEach((e, i) => {
        const y = e.offsetTop + e.offsetHeight / 2, py = i ? evs[i - 1].offsetTop + evs[i - 1].offsetHeight / 2 : 0, s = i % 2 ? -1 : 1, m = (py + y) / 2;
        p += ` C${cx} ${py + (y - py) * 0.3}, ${cx + s * W * 0.22} ${m - 20}, ${cx + s * W * 0.12} ${m} C${cx + s * W * 0.02} ${m + 16}, ${cx - s * W * 0.06} ${m - 10}, ${cx} ${y}`;
      });
      p += ` L${cx} ${H}`;
      loop.setAttribute('viewBox', `0 0 ${W} ${H}`);
      loop.innerHTML = `<path d="${p}" fill="none" stroke="#cfa46340" stroke-width="1"/><path id="lp" d="${p}" fill="none" stroke="#cfa463" stroke-width="1.6" stroke-linecap="round"/>`;
      lp = $('lp'); llen = lp.getTotalLength(); lp.style.strokeDasharray = llen; lp.style.strokeDashoffset = reduce || opts.preview ? 0 : llen;
      frame();
    };
    R.observe(new ResizeObserver(drawLoop)).observe(sch);
  }

  R.countdown(M, (D, H, Mi) => {
    $('cd').innerHTML = `<div><b>${D}</b><span>${plural(D, 'deň', 'dni', 'dní')}</span></div><div><b>${H}</b><span>${plural(H, 'hodina', 'hodiny', 'hodín')}</span></div><div><b>${Mi}</b><span>${plural(Mi, 'minúta', 'minúty', 'minút')}</span></div>`;
  }, () => { $('cd').innerHTML = '<div style="grid-column:1/-1"><b>Už sme svoji</b></div>'; });

  R.later(() => { $('heroline')?.classList.add('in'); R.qa('.hero .sprig').forEach((s) => s.classList.add('in')); }, 120);
  if (opts.preview) { $('heroline')?.classList.add('in'); R.qa('.hero .sprig').forEach((s) => s.classList.add('in')); }
  R.reveal('.rv,.rvd');

  function frame() {
    const vh = innerHeight;
    if (lp && !reduce && !opts.preview) { const bx = sch.getBoundingClientRect(), pr = Math.min(1, Math.max(0, (vh * 0.62 - bx.top) / bx.height)); lp.style.strokeDashoffset = llen * (1 - pr); }
    evs.forEach((e) => e.classList.toggle('on', opts.preview || reduce || e.getBoundingClientRect().top + e.offsetHeight / 2 < vh * 0.62));
  }
  R.onScroll(frame);

  R.menu({ delay: 0.1 });
  R.gallery(0.66);
  R.rsvp(M, (yes, first, r) => `<span class="scr">${yes ? 'Ďakujeme' : 'Škoda'}</span><h3>${first}</h3><p class="lead">${R.thanksText(M, yes, r)}</p>`);

  return R.cleanup(() => root.classList.remove('t-smaragd', 'js'));
}
