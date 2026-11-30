// Motív Obálka: obálka s pečaťou sa pri posúvaní otvorí, sekcie sa rozkladajú ako listy papiera.
import { model, rsvpFields, photo, runtime, esc, br, para, pad, splitTitle, cap, plural, rng, MON } from './common.js';

const spr = (seed, w, h) => {
  const r = rng(seed);
  let s = `<path d="M8 ${h - 6} Q${w / 2} ${h * 0.25} ${w - 8} ${h - 8}" fill="none" stroke="#a7b6b0" stroke-width="1.2"/>`;
  for (let i = 1; i < 8; i++) { const t = i / 8, x = 8 + (w - 16) * t, y = h - 6 - Math.sin(Math.PI * t) * h * 0.5; s += `<use href="#ob-leaf" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(i % 2 ? -60 : -120) + r() * 20}) scale(.55)"/>`; }
  s += `<use href="#ob-flower" x="${w / 2 - 9}" y="${h * 0.12}" width="18" height="18"/><use href="#ob-flower" x="${w / 2 + 8}" y="${h * 0.28}" width="12" height="12"/><use href="#ob-flower" x="${w / 2 - 22}" y="${h * 0.3}" width="11" height="11"/>`;
  return s;
};
const liner = () => {
  const r = rng(3);
  let t = '';
  for (let i = 0; i < 9; i++) { const x = r() * 120, y = r() * 120; t += `<g transform='translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(r() * 360).toFixed(0)})'><path d='M0 0 C4 -4 11 -4 15 0 C11 4 4 4 0 0Z' fill='%23a7b6b0' opacity='.7'/></g>`; }
  for (let i = 0; i < 6; i++) { const x = r() * 120, y = r() * 120; t += `<g transform='translate(${x.toFixed(0)} ${y.toFixed(0)})' fill='%23dfe8f2'>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx='0' cy='-4' rx='2.6' ry='4' transform='rotate(${a})'/>`).join('')}<circle r='1.6' fill='%237f97b1'/></g>`; }
  return `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'>${t}</svg>")`;
};
const ORN = (k) => `<svg class="orn" viewBox="0 0 120 22" style="--k:${k}" aria-hidden="true"><path d="M0 11 H46 M74 11 H120" stroke="#c3d1df"/><use href="#ob-flower" x="49" y="0" width="22" height="22"/></svg>`;
const SP = (seed, k) => `<svg class="sp" viewBox="0 0 90 44" aria-hidden="true" style="--k:${k}">${spr(seed, 90, 44)}</svg>`;
const h2s = (t, k) => { const [a, b] = splitTitle(t); return `<h2 style="--k:${k}">${a ? `<span class="scr">${esc(a.toLowerCase())}</span>` : ''}${esc(b.toLowerCase())}</h2>`; };
const sheet = (id, inner, { cls = 'sec', sheetCls = 'sheet', crease = true } = {}) =>
  `<section class="${cls}"${id ? ` id="${id}"` : ''}><div class="col"><div class="fold"><div class="${sheetCls}">${crease ? '<span class="crease"></span>' : ''}${inner}</div></div></div></section>`;

export function renderObalka(root, d, opts = {}) {
  const M = model(d);
  const R = runtime(root, opts);
  root.classList.add('t-obalka', 'js');
  root.style.setProperty('--liner', liner());
  const card = (c) => `<div class="card">${c.title ? `<h3>${esc(c.title)}</h3>` : ''}${c.subtitle ? `<p class="k">${esc(c.subtitle)}</p>` : ''}${c.text ? `<p>${para(c.text)}</p>` : ''}</div>`;
  const ini = `${esc((M.a[0] || '').toUpperCase())}&amp;${esc((M.b[0] || '').toUpperCase())}`;

  root.innerHTML = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<g id="ob-leaf"><path d="M0 0 C6 -6 16 -6 22 0 C16 6 6 6 0 0Z" fill="#a7b6b0"/><path d="M1 0 H20" stroke="#8e9e98" stroke-width=".6"/></g>
<symbol id="ob-flower" viewBox="-12 -12 24 24"><g fill="#dfe8f2"><ellipse cx="0" cy="-6" rx="4" ry="6"/><ellipse cx="0" cy="-6" rx="4" ry="6" transform="rotate(72)"/><ellipse cx="0" cy="-6" rx="4" ry="6" transform="rotate(144)"/><ellipse cx="0" cy="-6" rx="4" ry="6" transform="rotate(216)"/><ellipse cx="0" cy="-6" rx="4" ry="6" transform="rotate(288)"/></g><circle r="2.6" fill="#8aa2bb"/></symbol>
</defs></svg>
<button class="mbtn" id="mbtn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i></button>
<nav class="menu" id="menu" aria-label="Sekcie">${M.navHtml}</nav>
<div class="intro" id="intro">
<div class="scene" id="scene">
<div class="e2" id="e2">
<div class="e2-shadow" id="e2sh"></div>
<div class="e2-back" id="e2back"></div>
<div class="e2-card" id="e2card">
<div class="k1">Budeme sa brať</div>
<div class="k2">${esc(M.a)}<i>a</i>${esc(M.b)}</div>
<svg class="orn2" viewBox="0 0 120 22" aria-hidden="true"><path d="M0 11 H46 M74 11 H120" stroke="#c3d1df"/><use href="#ob-flower" x="49" y="0" width="22" height="22"/></svg>
${M.dp ? `<div class="k3">${pad(M.dp.d)} · ${pad(M.dp.m)} · ${M.dp.y}</div>` : ''}
${M.place ? `<div class="k4">${esc(M.place)}</div>` : ''}
</div>
<div class="e2-front" id="e2front"><svg viewBox="0 0 440 297" preserveAspectRatio="none" aria-hidden="true">
<defs>
<linearGradient id="ob-fr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7c8da"/><stop offset="1" stop-color="#9db2c9"/></linearGradient>
<linearGradient id="ob-sl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8ea5be"/><stop offset="1" stop-color="#a9bdd1"/></linearGradient>
<linearGradient id="ob-sr" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#8ea5be"/><stop offset="1" stop-color="#a9bdd1"/></linearGradient>
<linearGradient id="ob-bt" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#9cb1c8"/><stop offset="1" stop-color="#b4c6d9"/></linearGradient>
</defs>
<path d="M0 0 L220 170 L440 0 L440 297 L0 297Z" fill="url(#ob-fr)"/>
<path d="M0 1 L212 168 Q220 174 212 180 L0 296Z" fill="url(#ob-sl)"/>
<path d="M440 1 L228 168 Q220 174 228 180 L440 296Z" fill="url(#ob-sr)"/>
<path d="M0 297 L204 158 Q220 148 236 158 L440 297Z" fill="url(#ob-bt)"/>
<path d="M0 297 L204 158 Q220 148 236 158 L440 297" fill="none" stroke="#ffffff70" stroke-width="1"/>
</svg></div>
<div class="e2-flap-shadow" id="e2fsh"></div>
<div class="e2-flap" id="e2flap"><div class="f out"></div><div class="f in"></div></div>
<button class="e2-seal" id="seal" type="button" aria-label="Otvoriť obálku">
<span class="half l"><span class="wax"></span><span class="ini">${ini}</span></span>
<span class="half r"><span class="wax"></span><span class="ini">${ini}</span></span>
</button>
<div class="e2-hint" id="e2hint">Dotknite sa pečate</div>
</div>
<div class="cue lab" id="cue" aria-hidden="true">Posuňte a otvorte obálku<i></i></div>
</div>
</div>
<main>
${sheet('pozvanka', `${SP(1, 0)}
<p class="lab" style="--k:1">${esc(M.inviteLines[0] || 'S láskou Vás pozývame')}</p>
<h2 style="--k:2;margin-top:8px"><span class="scr">na našu</span>svadbu</h2>
${M.dp ? `<div class="date3" style="--k:3"><span>${cap(M.dayName)}</span><b>${M.dp.d}</b><span>${cap(MON[M.dp.m - 1])}</span></div>
<p class="lab" style="--k:4">${M.dp.y}${M.time ? ` · o ${esc(M.time)}` : ''}</p>` : ''}
${ORN(5)}
${M.place ? `<p style="--k:6">${M.placeLabel ? `${esc(M.placeLabel)}<br>` : ''}${esc(M.place)}</p>` : ''}`)}

${M.showStory ? sheet('pribeh', `${h2s(M.st.title, 0)}
${M.st.text ? `<p class="lead" style="--k:1">${para(M.st.text)}</p>` : ''}
${M.stItems.length ? `<ul class="mom" style="--k:2">${M.stItems.map((s) => `<li><b>${esc(s.year)}</b><p>${br(s.text)}</p></li>`).join('')}</ul>` : ''}`) : ''}

${M.wed ? sheet('', `<h2 style="--k:0"><span class="scr">do svadby</span>zostáva</h2><div class="cd" id="cd" style="--k:1"></div>`, { crease: false }) : ''}

${sheet('rsvp', `<h2 style="--k:0"><span class="scr">prídete?</span>potvrdenie účasti</h2>
<p class="lead" style="--k:1;margin-bottom:22px">${M.deadline ? `Prosíme o odpoveď do ${M.deadline}.` : 'Prosíme o odpoveď.'}</p>
<form id="f" novalidate style="--k:2">
${M.rv.question ? `<p class="lab" style="margin-bottom:14px">${esc(M.rv.question)}</p>` : ''}
${rsvpFields(M)}
<button class="send" type="submit">Odoslať odpoveď</button>
<div class="msg" id="msg" role="alert"></div>
</form>
<div class="thanks" id="ok" role="status"></div>`, { sheetCls: 'sheet rs' })}

${M.showSchedule ? sheet('program', `${h2s(M.sc.title || 'priebeh dňa', 0)}
<div class="tl" id="tl" style="--k:1"><div class="line"><div class="fill" id="fill"></div></div>${M.items.map((s, i) => `<div class="ev ${i % 2 ? 'r' : 'l'}"><svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><use href="#ob-flower" width="24" height="24"/></svg><div class="t"><b>${esc(s.time)}</b><span>${esc(s.title)}</span></div></div>`).join('')}</div>
${M.sc.note ? `<p class="lead" style="--k:2">${br(M.sc.note)}</p>` : ''}`) : ''}

${M.sections.map((s, n) => {
  const deco = n % 2 === 0;
  const k0 = deco ? 1 : 0;
  return sheet(`s-${s.i}`, `${deco ? SP(2 + n, 0) : ''}
${h2s(s.title, k0)}
${s.text ? `<p class="lead" style="--k:${k0 + 1}">${para(s.text)}</p>` : ''}
${s.cards.length ? `<div class="cards" style="--k:${k0 + 2}">${s.cards.map(card).join('')}</div>` : ''}`);
}).join('')}

${M.showGallery ? sheet('fotky', `${h2s(M.ga.title, 0)}
${M.ga.text ? `<p class="lead" style="--k:1">${para(M.ga.text)}</p>` : ''}
<div class="gal" id="gal" tabindex="0" aria-label="Galéria, posúvajte do strán" style="--k:2">${M.photos.map((p, i) => `<div class="ga">${photo(p, i, { top: ['#e6edf4', '#dfe6ec', '#eef2f6', '#e7e9f2', '#eef1f6', '#dfe6ec'], bottom: ['#93aac2', '#a7b6b0', '#a9bdd1', '#8f98b8', '#7f97b1', '#5f7b99'], figure: '#26354d', vb: '300 400', id: 'obg' })}${p.caption ? `<span>${esc(p.caption)}</span>` : ''}</div>`).join('')}</div>
<div class="gnav" style="--k:3"><button type="button" id="gp" aria-label="Predchádzajúca fotka">&#8592;</button><button type="button" id="gn" aria-label="Ďalšia fotka">&#8594;</button></div>`) : ''}

<footer class="end c" id="kontakt"><div class="col"><div class="fold"><div class="sheet">
<div class="scr" style="--k:0">${esc(M.co.title)}</div>
${ORN(1)}
${M.co.text ? `<p style="--k:2">${para(M.co.text)}</p>` : ''}
${M.co.footnote ? `<p style="--k:2">${br(M.co.footnote)}</p>` : ''}
<small style="--k:3">Pozvánka od <a href="/" style="color:inherit">ÁNO, prídem</a></small>
</div></div></div></footer>
</main>`;

  const { $, reduce } = R;
  const preview = !!opts.preview;

  // lupienky
  const scene = $('scene');
  const petals = [];
  { const r = rng(9); for (let i = 0; i < 16; i++) { const p = document.createElement('i'); p.className = 'petal'; scene.appendChild(p); petals.push({ el: p, x: (r() - 0.5) * 380, y: -(140 + r() * 260), rot: r() * 720 - 360, d: r() }); } }

  // obálka podľa posunutia stránky
  const intro = $('intro'), e2 = $('e2'), seal = $('seal'), cue = $('cue'), mbtn = $('mbtn');
  const ecard = $('e2card'), flap = $('e2flap'), back = $('e2back'), front = $('e2front'), fsh = $('e2fsh'), sh = $('e2sh'), hint = $('e2hint');
  const halves = [...seal.querySelectorAll('.half')];
  const cl = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const soft = (t) => 1 - (1 - t) ** 3;
  function env3(p) {
    // 1) pečať praskne a rozíde sa
    const s1 = soft(cl(p, 0.02, 0.14));
    halves[0].style.transform = `translate(${-s1 * 34}px, ${s1 * 26}px) rotate(${-s1 * 28}deg)`;
    halves[1].style.transform = `translate(${s1 * 34}px, ${s1 * 30}px) rotate(${s1 * 24}deg)`;
    halves.forEach((h) => (h.style.opacity = 1 - cl(p, 0.08, 0.16)));
    seal.style.pointerEvents = p > 0.05 ? 'none' : '';
    hint.style.opacity = 1 - cl(p, 0, 0.04);
    // 2) chlopňa sa otočí dozadu
    const f = ease(cl(p, 0.1, 0.34));
    flap.style.transform = `rotateX(${f * 180}deg)`;
    flap.classList.toggle('behind', f > 0.5);
    fsh.style.opacity = 1 - f;
    // 3) karta sa vysunie
    const H = e2.offsetHeight, W = e2.offsetWidth;
    const rise = ease(cl(p, 0.32, 0.58)) * H * 0.78;
    // 4) obálka odíde dole, karta sa presunie do stredu a priblíži
    const go = ease(cl(p, 0.6, 0.86));
    const zoom = ease(cl(p, 0.62, 0.95));
    const target = Math.min((innerWidth * 0.92) / ecard.offsetWidth, (innerHeight * 0.7) / ecard.offsetHeight, 1.9);
    const drop = go * (innerHeight * 0.75);
    [back, front, flap, fsh].forEach((el) => { el.style.translate = `0 ${drop}px`; el.style.opacity = 1 - cl(p, 0.66, 0.84); });
    sh.style.opacity = 1 - go;
    ecard.style.zIndex = go > 0 ? 5 : 2;
    ecard.style.transform = `translateY(${-rise * (1 - zoom) - H * 0.04 * zoom}px) scale(${1 + (target - 1) * zoom}) rotate(${(1 - zoom) * rise / H * -1.2}deg)`;
    ecard.style.boxShadow = `0 ${14 + zoom * 26}px ${34 + zoom * 40}px -18px #26354d${zoom > 0.1 ? '60' : '70'}`;
    cue.style.opacity = 1 - cl(p, 0, 0.06);
    const vh = innerHeight;
    petals.forEach((q) => { const t = cl(p, 0.55 + q.d * 0.1, 0.95); q.el.style.opacity = t > 0 && t < 1 ? Math.sin(t * Math.PI) * 0.9 : 0; q.el.style.transform = `translate(${q.x * t}px,${q.y * (1 - t) + t * vh * 0.45}px) rotate(${q.rot * t}deg)`; });
    mbtn.classList.toggle('show', p > 0.95);
    void W;
  }
  R.on(seal, 'click', () => { const top = intro.offsetTop + intro.offsetHeight - innerHeight; scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' }); });

  R.countdown(M, (D, H, Mi) => {
    $('cd').innerHTML = `<div><b>${D}</b><span>${plural(D, 'deň', 'dni', 'dní')}</span></div><div><b>${H}</b><span>${plural(H, 'hodina', 'hodiny', 'hodín')}</span></div><div><b>${Mi}</b><span>${plural(Mi, 'minúta', 'minúty', 'minút')}</span></div>`;
  }, () => { $('cd').innerHTML = '<div style="grid-column:1/-1"><b>Už sme svoji</b></div>'; });

  R.reveal('.fold', { threshold: 0.12, margin: '0px 0px -8% 0px' });

  const tl = $('tl'), fill = $('fill');
  const evs = R.qa('.ev');
  R.onScroll(() => {
    const vh = innerHeight;
    if (reduce) env3(1); else { const r = intro.getBoundingClientRect(); env3(cl(-r.top, 0, intro.offsetHeight - vh)); }
    if (tl) { const bx = tl.getBoundingClientRect(); fill.style.height = (preview ? 1 : cl(vh * 0.62 - bx.top, 0, bx.height)) * 100 + '%'; }
    evs.forEach((e) => e.classList.toggle('on', preview || reduce || e.getBoundingClientRect().top + e.offsetHeight / 2 < vh * 0.62));
  });

  R.menu({ delay: 0.1 });
  R.gallery(0.7);
  R.rsvp(M, (yes, first, r) => `<div class="scr">${yes ? 'ďakujeme' : 'škoda'}</div><h2>${first}</h2><p class="lead">${R.thanksText(M, yes, r)}</p>`);

  return R.cleanup(() => { root.classList.remove('t-obalka', 'js'); root.style.removeProperty('--liner'); petals.forEach((p) => p.el.remove()); });
}
