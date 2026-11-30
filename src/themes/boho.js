// Motív Boho: pampasová tráva, oblúky, rukopisné písmo a poletujúce chmýří.
import { model, rsvpFields, photo, runtime, esc, br, para, pad, splitTitle, cap, plural, rng, MON } from './common.js';

function plume(r, x0, y0, len, ang, col, dense) {
  const a = (ang * Math.PI) / 180, bend = (r() - 0.5) * 80;
  const x1 = x0 + Math.sin(a) * len, y1 = y0 - Math.cos(a) * len;
  const cx = (x0 + x1) / 2 + bend, cy = (y0 + y1) / 2;
  const L = len * 1.08;
  let s = `<path class="st" style="--l:${L.toFixed(0)}" d="M${x0} ${y0} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="#b98670" stroke-width="2.2" stroke-linecap="round"/>`;
  let fx = '';
  const n = dense ? 150 : 90;
  for (let i = 0; i < n; i++) {
    const t = 0.42 + r() * 0.58, u = 1 - t;
    const px = u * u * x0 + 2 * u * t * cx + t * t * x1, py = u * u * y0 + 2 * u * t * cy + t * t * y1;
    const tx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), ty = 2 * u * (cy - y0) + 2 * t * (y1 - cy), tl = Math.hypot(tx, ty);
    const side = r() < 0.5 ? -1 : 1, nx = (-ty / tl) * side, ny = (tx / tl) * side;
    const fl = (14 + r() * 46) * Math.sin(Math.PI * Math.min(1, (t - 0.38) / 0.62)) + 6;
    const ex = px + nx * fl + (tx / tl) * fl * 0.9, ey = py + ny * fl + (ty / tl) * fl * 0.9;
    const mx = px + nx * fl * 0.35 + (tx / tl) * fl * 0.6 + (r() - 0.5) * 8, my = py + ny * fl * 0.35 + (ty / tl) * fl * 0.6;
    fx += `<path d="M${px.toFixed(1)} ${py.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}"/>`;
  }
  s += `<g class="fx" fill="none" stroke="${col}" stroke-width=".9" stroke-linecap="round" opacity=".85">${fx}</g>`;
  const lx = x0 + (r() - 0.5) * 30;
  s += `<path class="fx" d="M${x0} ${y0} C${lx - 40} ${y0 - len * 0.3} ${lx + 30} ${y0 - len * 0.55} ${lx - 20 + r() * 40} ${y0 - len * 0.85}" fill="none" stroke="#c99a84" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
  return s;
}
function plumes(seed, n, small) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) {
    const len = (small ? 230 : 300) + r() * 90, ang = -28 + i * (56 / Math.max(1, n - 1)) + (r() - 0.5) * 10;
    const col = ['#d8b39f', '#e4c6b4', '#c9a08b'][i % 3];
    out += `<g class="f" style="--d:${(6 + r() * 3).toFixed(1)}s;--dl:${(-r() * 4).toFixed(1)}s">${plume(r, 150 + (r() - 0.5) * 40, 418, len, ang, col, !small)}</g>`;
  }
  return out;
}
const P = (cls, seed, n, small) => `<svg class="plume ${cls}" viewBox="0 0 300 420" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${plumes(seed, n, small)}</svg>`;
const BUD = `<svg class="bud" viewBox="0 0 46 60" aria-hidden="true"><g fill="none" stroke="#c9a08b" stroke-width="1" stroke-linecap="round">${Array.from({ length: 16 }, (_, k) => { const a = (k / 15 - 0.5) * 2.2; return `<path d="M23 58 Q${23 + Math.sin(a) * 10} ${40} ${23 + Math.sin(a) * 22} ${58 - 46 * Math.cos(a * 0.6)}"/>`; }).join('')}<circle cx="23" cy="58" r="3.5" fill="#a5655a" stroke="none"/></g></svg>`;
const SEASON = (m) => (m >= 3 && m <= 5 ? 'jar' : m >= 6 && m <= 8 ? 'leto' : m >= 9 && m <= 11 ? 'jeseň' : 'zima');
// nadpis: prvé slová písaným písmom, posledné slovo veľkými písmenami
const h2s = (t) => { const [a, b] = splitTitle(t); return `${a ? `<span class="scr">${esc(a.toLowerCase())}</span>` : ''}${esc(b.toLowerCase())}`; };

export function renderBoho(root, d, opts = {}) {
  const M = model(d);
  const R = runtime(root, opts);
  root.classList.add('t-boho', 'js');
  const card = (c) => `<div class="card rv">${c.title ? `<h3>${esc(c.title)}</h3>` : ''}${c.subtitle ? `<p class="k">${esc(c.subtitle)}</p>` : ''}${c.text ? `<div class="rule"></div><p>${para(c.text)}</p>` : ''}</div>`;

  root.innerHTML = `
<canvas id="fluff" aria-hidden="true"></canvas>
<button class="mbtn" id="mbtn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i></button>
<nav class="menu" id="menu" aria-label="Sekcie">${M.navHtml}</nav>
<main>
<header class="hero">
<div class="stage" id="stage">
<div class="a1"></div>
${P('p1', 3, 3)}
<div class="std"><span class="cap">Svadba</span>${M.dp ? `<span class="scr">${SEASON(M.dp.m)}</span><span class="cap">${M.dp.y}</span>` : ''}</div>
${P('p2', 9, 2)}
<div class="a2"><h1>${esc(M.a)}</h1><div class="ln"></div><h1>${esc(M.b)}</h1></div>
${M.dp ? `<div class="vd">${pad(M.dp.d)}/${pad(M.dp.m)}/${String(M.dp.y).slice(-2)}</div>` : ''}
</div>
<div class="hint" aria-hidden="true">Posuňte<i></i></div>
</header>

<section class="band inv" id="pozvanka"><div class="col"><div class="ac rv">
${P('', 21, 2, true)}
<h2><span class="scr">s láskou</span>${esc((M.inviteLines[0] || 'pozývame ťa').toLowerCase())}</h2>
${M.inviteLines.slice(1).map((l) => `<p class="lead">${esc(l)}</p>`).join('')}
${M.dp ? `<div class="date"><span>${cap(M.dayName)}</span><b>${M.dp.d}</b><span>${cap(MON[M.dp.m - 1])}</span></div><div class="year">${M.dp.y}${M.time ? ` · ${esc(M.time)}` : ''}</div>` : ''}
<div class="rule"></div>
${M.place ? `<div class="place">${M.placeLabel ? `<small>${esc(M.placeLabel)}</small>` : ''}<b>${esc(M.place)}</b></div>` : ''}
</div></div></section>

${M.showStory ? `<section class="band" id="pribeh" style="padding-top:10px"><div class="col">
<h2 class="c rv">${h2s(M.st.title)}</h2>
${M.st.text ? `<p class="lead c rv d1">${para(M.st.text)}</p>` : ''}
${M.stItems.length ? `<div class="story">${M.stItems.map((s, i) => `<div class="mile rv"><div class="yr"><svg viewBox="0 0 96 128" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="none" stroke="${i % 2 ? '#d8b39f' : '#e9cdbd'}" stroke-width=".8" opacity=".8">${Array.from({ length: 14 }, (_, k) => `<path d="M48 128 Q${40 + k * 1.5} ${80 - k * 2} ${20 + k * 4.5} ${26 + (k % 4) * 6}"/>`).join('')}</g></svg>${esc(s.year)}</div><p>${br(s.text)}</p></div>`).join('')}</div>` : ''}
</div></section>` : ''}

${M.wed ? `<section class="band cdband"><div class="col c">
<h2 class="rv"><span class="scr">do svadby</span>zostáva</h2>
<div class="cd" id="cd">${['d', 'h', 'm'].map((k) => `<div class="rv"><b id="cd${k}"></b><span id="cl${k}"></span></div>`).join('')}</div>
</div></section>` : ''}

<section class="band" id="rsvp"><div class="col"><div class="ac rs rv">
<h2 class="c"><span class="scr">prídete?</span></h2>
<p class="lead">${M.deadlineText}</p>
<form id="f" novalidate>
<h3>${esc(M.rv.question || 'Zúčastníte sa?')}</h3>
<p class="lead">${M.dp ? `${cap(M.dayName)} ${M.dateLong}` : ''}</p>
${rsvpFields(M)}
<button class="send" type="submit">Odoslať odpoveď</button>
<div class="msg" id="msg" role="alert"></div>
</form>
<div class="thanks" id="ok" role="status"></div>
</div></div></section>

${M.showSchedule ? `<section class="band" id="program" style="padding-top:20px"><div class="col">
<h2 class="c rv"><span class="scr">priebeh dňa</span>${esc((M.sc.title || 'harmonogram').toLowerCase())}</h2>
<div class="tl" id="tl"><svg class="stalk" id="stalk" aria-hidden="true"></svg>${M.items.map((s, i) => `<div class="ev ${i % 2 ? 'r' : 'l'}">${BUD}<div class="t"><b>${esc(s.time)}</b>${esc(s.title)}</div></div>`).join('')}</div>
${M.sc.note ? `<p class="tlnote rv">${br(M.sc.note)}</p>` : ''}
</div></section>` : ''}

${M.sections.map((s) => `<section class="band c" id="s-${s.i}"><div class="col">
<h2 class="rv">${h2s(s.title)}</h2>
${s.text ? `<p class="lead rv d1">${para(s.text)}</p>` : ''}
${s.cards.length ? `<div class="cards">${s.cards.map(card).join('')}</div>` : ''}
</div></section>`).join('')}

${M.showGallery ? `<section class="band c" id="fotky"><div class="col">
<h2 class="rv">${h2s(M.ga.title)}</h2>
${M.ga.text ? `<p class="lead rv d1">${para(M.ga.text)}</p>` : ''}
<div class="gal" id="gal" tabindex="0" aria-label="Galéria, posúvajte do strán">${M.photos.map((p, i) => `<div class="ga">${photo(p, i, { top: ['#ecd6cb', '#e9cdbd', '#f4e7e0', '#d8b39f', '#f1d2bf', '#ebe1dd'], bottom: ['#c58c7d', '#a5655a', '#d8b39f', '#8f5248', '#c97f62', '#a5655a'], figure: '#4a2c25', vb: '300 430', id: 'bhg' })}${p.caption ? `<span>${esc(p.caption)}</span>` : ''}</div>`).join('')}</div>
<div class="gnav"><button type="button" id="gp" aria-label="Predchádzajúca fotka">&#8592;</button><button type="button" id="gn" aria-label="Ďalšia fotka">&#8594;</button></div>
</div></section>` : ''}

<footer class="foot" id="kontakt"><div class="col"><div class="ac tc rv">
${P('', 40, 3, true)}
<h2>${h2s(M.co.title)}</h2>
${M.co.text ? `<p>${para(M.co.text)}</p>` : ''}
${M.co.footnote ? `<p>${br(M.co.footnote)}</p>` : ''}
<small>Pozvánka od <a href="/" style="color:inherit">ÁNO, prídem</a></small>
</div></div></footer>
</main>`;

  const { $, reduce } = R;

  // harmonogram: rastúca stonka
  const tl = $('tl');
  const evs = R.qa('.ev');
  let sp = null, slen = 0;
  if (tl) {
    const stalk = $('stalk');
    const drawStalk = () => {
      const H = tl.clientHeight;
      let p = 'M30 0';
      for (let y = 0; y < H; y += 80) p += ` Q${(y / 80) % 2 ? 18 : 42} ${y + 40} 30 ${Math.min(H, y + 80)}`;
      stalk.setAttribute('viewBox', `0 0 60 ${H}`);
      stalk.innerHTML = `<path d="${p}" fill="none" stroke="#d8b39f" stroke-width="1" stroke-dasharray="1 6"/><path id="sp" d="${p}" fill="none" stroke="#a5655a" stroke-width="2" stroke-linecap="round"/>`;
      sp = $('sp'); slen = sp.getTotalLength(); sp.style.strokeDasharray = slen; sp.style.strokeDashoffset = opts.preview ? 0 : slen;
      frame();
    };
    R.observe(new ResizeObserver(drawStalk)).observe(tl);
  }

  R.countdown(M, (D, H, Mi) => {
    [['d', D, 'deň', 'dni', 'dní'], ['h', H, 'hodina', 'hodiny', 'hodín'], ['m', Mi, 'minúta', 'minúty', 'minút']].forEach(([k, v, a, b, c]) => { $('cd' + k).textContent = v; $('cl' + k).textContent = plural(v, a, b, c); });
  }, () => { $('cd').innerHTML = '<div style="grid-column:1/-1"><b>Už sme svoji</b></div>'; });

  R.reveal('.rv');

  const stage = $('stage'), a1 = stage.querySelector('.a1'), a2 = stage.querySelector('.a2'), p1 = stage.querySelector('.p1'), p2 = stage.querySelector('.p2');
  function frame() {
    const y = scrollY, vh = innerHeight;
    if (!reduce && y < vh * 1.2) { const p = y / vh; a1.style.transform = `translate(${-p * 40}px,${p * 60}px) rotate(${-p * 4}deg)`; a2.style.transform = `translate(${p * 30}px,${p * 20}px)`; p1.style.transform = `translate(${-p * 70}px,${p * 20}px) rotate(${-p * 8}deg)`; p2.style.transform = `translate(${p * 60}px,${-p * 30}px) rotate(${p * 10}deg)`; }
    if (sp && !opts.preview) { const bx = tl.getBoundingClientRect(), pr = Math.min(1, Math.max(0, (vh * 0.62 - bx.top) / bx.height)); sp.style.strokeDashoffset = slen * (1 - pr); }
    evs.forEach((ev) => ev.classList.toggle('on', opts.preview || reduce || ev.getBoundingClientRect().top + ev.offsetHeight / 2 < vh * 0.62));
  }
  R.onScroll(frame);

  // poletujúce chmýří
  const cv = $('fluff'), cx = cv.getContext('2d');
  let W, H, lastY = scrollY;
  const parts = [];
  const size = () => { const dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size();
  R.on(window, 'resize', size);
  if (!reduce) {
    const r = rng(5);
    for (let i = 0; i < 26; i++) parts.push({ x: r() * W, y: r() * H, s: 1 + r() * 2.2, vx: 0.15 + r() * 0.35, vy: -0.05 - r() * 0.2, ph: r() * 6.3 });
    R.loop(() => {
      const dy = scrollY - lastY; lastY = scrollY;
      cx.clearRect(0, 0, W, H);
      parts.forEach((p) => {
        p.ph += 0.02; p.x += p.vx + Math.sin(p.ph) * 0.3; p.y += p.vy - (dy * 0.15 * p.s) / 3;
        if (p.x > W + 10) p.x = -10; if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
        cx.strokeStyle = 'rgba(185,134,112,.45)'; cx.lineWidth = 0.7; cx.beginPath();
        for (let k = 0; k < 5; k++) { const a = p.ph * 0.5 + k * 1.256; cx.moveTo(p.x, p.y); cx.lineTo(p.x + Math.cos(a) * p.s * 2.4, p.y + Math.sin(a) * p.s * 2.4); }
        cx.stroke();
      });
    });
  }

  R.menu({ delay: 0.2 });
  R.gallery(0.66);
  R.rsvp(M, (yes, first, r) => `<span class="scr" style="font-size:40px">${yes ? 'ďakujeme' : 'škoda'}</span><h3>${first}</h3><p>${R.thanksText(M, yes, r)}</p>`);

  return R.cleanup(() => root.classList.remove('t-boho', 'js'));
}
