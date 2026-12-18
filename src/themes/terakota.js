// Motív Terakota: papierové karty, terakotové panely, kresby jednou linkou a tieň lístia.
import { esc, plural } from '../util.js';
import { gdprNote } from './common.js';

const MON = ['januára', 'februára', 'marca', 'apríla', 'mája', 'júna', 'júla', 'augusta', 'septembra', 'októbra', 'novembra', 'decembra'];
const MON_S = ['Jan', 'Feb', 'Mar', 'Apr', 'Máj', 'Jún', 'Júl', 'Aug', 'Sept', 'Okt', 'Nov', 'Dec'];
const DAY_S = ['NED', 'PON', 'UTO', 'STR', 'ŠTV', 'PIA', 'SOB'];
const DAY_L = ['nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'];
const parts = (d) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
  return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
};
const fmt = (d) => {
  const p = parts(d);
  return p ? `${p.d}. ${MON[p.m - 1]} ${p.y}` : '';
};
const br = (s) => esc(s).replace(/\n/g, '<br>');
const para = (s) => {
  const t = String(s ?? '').trim();
  return t ? t.split(/\n\s*\n/).map((p) => br(p.trim())).join('<br><br>') : '';
};
const pad = (n) => String(n).padStart(2, '0');

const rng = (seed) => {
  let s = seed * 9301 + 49297;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
const P = (d, i) => `<path pathLength="1" style="--i:${i}" d="${d}"/>`;

function iris() {
  let i = 0, s = '';
  s += P('M45 150 C44 120 47 95 45 70', i++);
  s += P('M45 150 C30 125 26 100 34 80 C36 96 40 120 45 150', i++);
  s += P('M46 140 C60 118 64 100 58 86 C55 104 50 122 46 140', i++);
  s += P('M45 70 C40 64 40 56 45 52 C50 56 50 64 45 70', i++);
  s += P('M45 52 C36 40 30 22 42 8 C46 20 48 36 45 52', i++);
  s += P('M45 52 C56 42 66 30 58 14 C52 26 48 40 45 52', i++);
  s += P('M44 54 C30 52 14 58 10 72 C22 72 34 64 44 54', i++);
  s += P('M46 54 C60 50 76 56 80 70 C68 72 56 64 46 54', i++);
  s += P('M20 66 C26 64 32 62 38 58', i++) + P('M70 64 C64 62 58 60 52 57', i++);
  s += P('M43 34 C42 28 42 20 42 14', i++);
  return s;
}
function lily() {
  let i = 0, s = '';
  s += P('M70 160 C68 130 74 110 70 86', i++);
  s += P('M70 150 C50 140 30 124 22 104 C40 112 56 126 70 150', i++);
  for (let k = 0; k < 6; k++) {
    const a = -Math.PI / 2 + (k - 2.5) * 0.5, L = k % 2 ? 48 : 56, ex = 70 + Math.cos(a) * L, ey = 80 + Math.sin(a) * L * 0.85, w = k % 2 ? 10 : 13;
    const nx = -Math.sin(a) * w, ny = Math.cos(a) * w, mx = 70 + Math.cos(a) * L * 0.5, my = 80 + Math.sin(a) * L * 0.42;
    s += P(`M70 82 Q${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)} Q${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} 70 82`, i++);
    s += P(`M70 82 Q${(mx + nx * 0.2).toFixed(1)} ${(my + ny * 0.2).toFixed(1)} ${(70 + Math.cos(a) * L * 0.8).toFixed(1)} ${(80 + Math.sin(a) * L * 0.68).toFixed(1)}`, i++);
  }
  for (let k = 0; k < 5; k++) {
    const a = -Math.PI / 2 + (k - 2) * 0.3, ex = 70 + Math.cos(a) * 30, ey = 80 + Math.sin(a) * 30;
    s += P(`M70 80 L${ex.toFixed(1)} ${ey.toFixed(1)}`, i++) + `<ellipse pathLength="1" style="--i:${i++}" cx="${ex.toFixed(1)}" cy="${(ey - 2).toFixed(1)}" rx="1.6" ry="3"/>`;
  }
  return s;
}
function sprig() {
  let i = 0, s = P('M40 120 C38 90 44 60 40 10', i++);
  for (let k = 0; k < 7; k++) {
    const y = 100 - k * 13, side = k % 2 ? 1 : -1, L = 16 - k * 1.2, ex = 40 + side * L, ey = y - L * 0.9;
    s += P(`M${40 + side * 0.5} ${y} Q${(40 + side * L * 0.9).toFixed(1)} ${(y - 2).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)} Q${(40 + side * L * 0.2).toFixed(1)} ${(y - L * 0.8).toFixed(1)} ${40 + side * 0.5} ${y}`, i++);
  }
  return s;
}
function leaves() {
  const r = rng(12);
  const branch = (x, y, ang, len, sc) => {
    const a = (ang * Math.PI) / 180;
    let s = `<path d="M${x} ${y} q${Math.cos(a) * len * 0.5} ${Math.sin(a) * len * 0.5 - 40} ${Math.cos(a) * len} ${Math.sin(a) * len}" stroke="#3a1a10" stroke-width="${6 * sc}" fill="none"/>`;
    for (let k = 0; k < 18; k++) {
      const t = k / 18, px = x + Math.cos(a) * len * t, py = y + Math.sin(a) * len * t - 40 * Math.sin(Math.PI * t), side = k % 2 ? 1 : -1, la = a + side * (0.7 + r() * 0.5), L = (50 + r() * 50) * sc;
      const cx = (px + (Math.cos(la) * L) / 2).toFixed(0), cy = (py + (Math.sin(la) * L) / 2).toFixed(0);
      s += `<g class="lf" style="animation-delay:${(-r() * 3).toFixed(2)}s"><ellipse cx="${cx}" cy="${cy}" rx="${(L / 2).toFixed(0)}" ry="${(L / 5.5).toFixed(0)}" transform="rotate(${((la * 180) / Math.PI).toFixed(0)} ${cx} ${cy})" fill="#3a1a10"/></g>`;
    }
    return s;
  };
  return branch(-40, 120, 18, 620, 1.2) + branch(-60, 330, -8, 420, 0.9) + branch(1060, 820, 200, 560, 1.1) + branch(1040, 980, 215, 380, 0.8);
}

function shot(p, i) {
  const img = p.src
    ? `<img src="${esc(p.src)}" alt="${esc(p.caption || '')}" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`
    : `<svg viewBox="0 0 300 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="tkg${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${i % 2 ? '#e7d5cc' : '#d9b8a8'}"/><stop offset="1" stop-color="${i % 2 ? '#b9705a' : '#a44f3a'}"/></linearGradient></defs><rect width="300" height="440" fill="url(#tkg${i})"/><circle cx="${110 + (i % 6) * 16}" cy="160" r="50" fill="#fff" opacity=".3"/><path d="M95 440 V330 q0-34 24-44 q-10-24 6-38 q22-16 36 4 q10 18-4 34 q28 10 28 44 V440Z M175 440 V340 q2-36 28-46 q-8-26 8-38 q20-12 32 6 q8 18-4 32 q26 12 26 46 V440Z" fill="#4a1f14" opacity=".65"/></svg>`;
  return `<div class="ga"><div class="ph">${img}</div>${p.caption ? `<span>${esc(p.caption)}</span>` : ''}</div>`;
}

export function renderTerakota(root, d, opts = {}) {
  const ac = new AbortController();
  const sig = { signal: ac.signal };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const a = d.names?.a || '';
  const b = d.names?.b || '';
  const dp = parts(d.date);
  const [hh, mm] = (d.time || '12:00').split(':').map(Number);
  const wed = dp ? new Date(dp.y, dp.m - 1, dp.d, hh || 0, mm || 0) : null;
  const initials = [a[0] || '', '&amp;', b[0] || '', dp ? String(dp.y).slice(-2) : ''];

  const st = d.story || {};
  const stItems = (st.items || []).filter((m) => m.year || m.text);
  const rv = d.rsvp || {};
  const menus = (rv.menus || []).map((m) => m.name).filter(Boolean);
  const maxG = Math.max(1, Math.min(20, +rv.maxGuests || 1));
  const sc = d.schedule || {};
  const items = (sc.items || []).filter((e) => e.time || e.title).slice().sort((x, y) => (x.time || '').localeCompare(y.time || ''));
  const ga = d.gallery || {};
  const photos = (ga.photos || []).filter((p) => p.src || p.caption);
  const co = d.contact || {};
  const sections = (d.sections || []).map((s, i) => ({ ...s, i })).filter((s) => !s.hidden);

  const nav = [['pozvanka', 'Pozvánka']];
  if (!st.hidden) nav.push(['pribeh', st.title || 'Náš príbeh']);
  nav.push(['rsvp', 'Potvrdenie účasti']);
  if (!sc.hidden && items.length) nav.push(['program', sc.title || 'Harmonogram']);
  sections.forEach((s) => nav.push([`s-${s.i}`, s.title || 'Sekcia']));
  if (!ga.hidden && photos.length) nav.push(['fotky', ga.title || 'Fotky']);
  nav.push(['kontakt', co.title || 'Kontakt']);

  // striedanie papier / terakota pre sekcie za harmonogramom (ten je terakotový)
  let tone = !sc.hidden && items.length ? 'tc' : 'pa';
  const next = () => (tone = tone === 'tc' ? 'pa' : 'tc');
  const card = (c) =>
    `<div class="card rv">${c.title ? `<h3>${esc(c.title)}</h3>` : ''}${c.subtitle ? `<p class="k">${esc(c.subtitle)}</p>` : ''}${c.text ? `<div class="slash"></div><p>${para(c.text)}</p>` : ''}</div>`;

  const sectionHtml = sections
    .map((s, n) => {
      const t = next();
      const cards = (s.cards || []).filter((c) => c.title || c.subtitle || c.text);
      const art =
        n === 0
          ? `<svg class="art draw rv" viewBox="0 0 140 160" style="width:120px;height:140px;color:${t === 'tc' ? 'var(--pa2)' : 'var(--tc)'};margin-bottom:20px" aria-hidden="true">${lily()}</svg>`
          : n % 2 === 0
            ? `<svg class="art draw rv sway" viewBox="0 0 80 120" style="width:70px;height:110px;color:${t === 'tc' ? 'var(--pa2)' : 'var(--tc)'};margin-bottom:22px" aria-hidden="true">${sprig()}</svg>`
            : '';
      return `<section class="panel ${t} c" id="s-${s.i}"><div class="col">
        ${art}
        <h2 class="rv">${esc(s.title)}</h2>
        ${s.text ? `<p class="lead rv d1">${para(s.text)}</p>` : ''}
        ${cards.length ? `<div class="cards">${cards.map(card).join('')}</div>` : ''}
      </div></section>`;
    })
    .join('');

  const yr = (y) => {
    const t = String(y || '');
    return /^\d{4}$/.test(t) ? `${t.slice(0, 2)}<br>${t.slice(2)}` : esc(t);
  };
  const inviteLines = String(d.invite || '').split('\n').map((l) => l.trim()).filter(Boolean);

  root.classList.add('t-terakota', 'js');
  root.innerHTML = `
<div class="shade" aria-hidden="true"><svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">${leaves()}</svg></div>
<button class="mbtn" aria-label="Menu" aria-expanded="false"><i></i></button>
<nav class="menu" aria-label="Sekcie">${nav.map((n) => `<a href="#${n[0]}">${esc(n[1])}</a>`).join('')}</nav>

<header class="hero">
<div class="hcard">
<span class="corner a">L</span><span class="corner b">O</span><span class="corner c2">V</span><span class="corner d">E</span>
<svg class="art draw hero-iris" viewBox="0 0 90 150" aria-hidden="true">${iris()}</svg>
<div>${inviteLines.map((l) => `<div class="sp">${esc(l)}</div>`).join('')}</div>
<h1>${esc(a)}<br>&amp; ${esc(b)}</h1>
${
  dp
    ? `<div class="stack"><div class="dg l">${pad(dp.d)}<br>${pad(dp.m)}</div><div></div><div class="mid"><i></i></div><div></div><div class="dg r">${pad(hh || 0)}<br>${pad(mm || 0)}</div></div>`
    : '<div></div>'
}
</div>
</header>

<section class="panel pa c" id="pozvanka">
<div class="col">
<svg class="art draw rv sway" viewBox="0 0 80 120" style="width:70px;height:110px;color:var(--tc)" aria-hidden="true">${sprig()}</svg>
<h2 class="big rv d1" style="margin-top:26px">Budeme<br>sa<br>brať</h2>
<p class="sp rv d2" style="margin-top:22px">${esc(a)} &amp; ${esc(b)}</p>
${
  dp
    ? `<div class="info3 rv"><div><b>${dp.d}</b><span>${MON_S[dp.m - 1]}</span></div><div><b>${DAY_S[wed.getDay()]}</b><span>${dp.y}</span></div><div><b>${esc(d.time || '')}</b><span>Obrad</span></div></div>`
    : ''
}
${d.place ? `<p class="lead rv">${d.placeLabel ? `${esc(d.placeLabel)}: ` : ''}${esc(d.place)}</p>` : ''}
</div>
</section>

${
  st.hidden
    ? ''
    : `<section class="panel tc" id="pribeh">
<div class="col">
<h2 class="c rv">${esc(st.title)}</h2>
<div class="slash rv"></div>
${st.text ? `<p class="lead c rv">${para(st.text)}</p>` : ''}
${stItems.length ? `<div class="story">${stItems.map((m) => `<div class="mile rv"><div class="yr">${yr(m.year)}</div><p>${br(m.text)}</p></div>`).join('')}</div>` : ''}
</div>
</section>`
}

${
  wed
    ? `<section class="panel pa c">
<div class="col">
<p class="sp rv">Save the date</p>
<h2 class="rv d1" style="margin-top:12px">Do svadby zostáva</h2>
<div class="cd rv d2"></div>
</div>
</section>`
    : ''
}

<section class="panel pa" id="rsvp" style="padding-top:20px">
<div class="col">
<h2 class="c rv">Prídete?</h2>
<p class="lead c rv d1">${rv.deadline ? `Prosíme o potvrdenie účasti do ${fmt(rv.deadline)}.` : 'Prosíme o potvrdenie účasti.'}</p>
<div class="fcard rv d2">
<span class="corner a">${esc(initials[0])}</span><span class="corner b">${initials[1]}</span><span class="corner c2">${esc(initials[2])}</span><span class="corner d">${esc(initials[3])}</span>
<form class="tk-form" novalidate>
<h3>${esc(rv.question || 'Zúčastníte sa?')}</h3>
${dp ? `<p class="lead">${DAY_L[wed.getDay()]} ${fmt(d.date)}</p>` : ''}
<label class="fld"><span>Vaše meno</span><input class="inp" name="nm" autocomplete="name" maxlength="120"></label>
<div class="choice" role="radiogroup" aria-label="Účasť">
<label><input type="radio" name="c" value="ano"><span>${esc(rv.yes)}</span></label>
<label><input type="radio" name="c" value="nie"><span>${esc(rv.no)}</span></label>
</div>
<div class="more">
<div class="${menus.length && !rv.hideCount ? 'two' : ''}">
${rv.hideCount ? '' : `<label class="fld"><span>Počet osôb</span><select class="inp" name="pc">${Array.from({ length: maxG }, (_, i) => `<option value="${i + 1}">${i + 1} ${plural(i + 1, 'osoba', 'osoby', 'osôb')}</option>`).join('')}</select></label>`}
${menus.length ? `<label class="fld"><span>Menu</span><select class="inp" name="mn">${menus.map((m) => `<option>${esc(m)}</option>`).join('')}</select></label>` : ''}
</div>
<label class="fld"><span>Alergie, odkaz, pesnička</span><textarea class="inp" name="tx" maxlength="1000"></textarea></label>
</div>
${gdprNote(a, b)}<button class="send" type="submit">Odoslať</button>
<div class="msg" role="alert"></div>
</form>
<div class="thanks" role="status"></div>
</div>
</div>
</section>

${
  !sc.hidden && items.length
    ? `<section class="panel tc" id="program">
<div class="col">
<h2 class="c rv">${esc(sc.title)}</h2>
<div class="sch rv">
<div class="strip"><span>Svadba · zábava · dobré jedlo</span></div>
<div class="evs"><div class="line"><div class="fill"></div></div>${items
        .map((e) => `<div class="ev"><span class="dot"></span><div class="tx"><div class="tm"><b>${esc(e.time)}</b></div><h3>${esc(e.title)}</h3></div></div>`)
        .join('')}</div>
</div>
${sc.note ? `<p class="note rv">${br(sc.note)}</p>` : ''}
</div>
</section>`
    : ''
}

${sectionHtml}

${
  !ga.hidden && photos.length
    ? `<section class="panel ${next()} c" id="fotky">
<div class="col">
<h2 class="rv">${esc(ga.title)}</h2>
${ga.text ? `<p class="lead rv d1">${para(ga.text)}</p>` : ''}
<div class="gal" tabindex="0" aria-label="Galéria, posúvajte do strán">${photos.map(shot).join('')}</div>
<div class="gnav"><button type="button" class="gp" aria-label="Predchádzajúca fotka">&#8592;</button><button type="button" class="gn" aria-label="Ďalšia fotka">&#8594;</button></div>
</div>
</section>`
    : ''
}

<footer class="panel tc c foot" id="kontakt">
<div class="col">
<svg class="art draw rv sway" viewBox="0 0 90 150" aria-hidden="true">${iris()}</svg>
<h2 class="rv" style="margin-top:18px">${esc(co.title)}</h2>
${co.text ? `<p class="rv d1">${para(co.text)}</p>` : ''}
${co.footnote ? `<p class="rv d1">${br(co.footnote)}</p>` : ''}
<small class="rv d2">Pozvánka od <a href="/" style="color:inherit">ÁNO, prídem</a></small>
</div>
</footer>`;

  const q = (s) => root.querySelector(s);
  const qa = (s) => [...root.querySelectorAll(s)];

  // odpočet
  let timer = null;
  const cd = q('.cd');
  if (cd && wed) {
    const tick = () => {
      let t = wed - Date.now();
      if (t <= 0) {
        cd.innerHTML = '<div style="grid-column:1/-1"><b style="font-size:36px">Už sme svoji</b></div>';
        return;
      }
      const D = Math.floor(t / 864e5); t -= D * 864e5;
      const H = Math.floor(t / 36e5); t -= H * 36e5;
      const M = Math.floor(t / 6e4);
      cd.innerHTML = `<div><b>${D}</b><span>${plural(D, 'deň', 'dni', 'dní')}</span></div><div><b>${H}</b><span>hod.</span></div><div><b>${M}</b><span>min.</span></div>`;
    };
    tick();
    timer = setInterval(tick, 20000);
  }

  // objavovanie pri posúvaní
  let io = null;
  const heroIris = q('.hero-iris');
  const t0 = setTimeout(() => heroIris?.classList.add('in'), 300);
  if (opts.preview || reduce || !('IntersectionObserver' in window)) {
    qa('.rv').forEach((e) => e.classList.add('in'));
    heroIris?.classList.add('in');
  } else {
    io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }),
      { threshold: 0.15, rootMargin: '0px 0px -6% 0px' }
    );
    qa('.rv').forEach((e) => io.observe(e));
  }

  // tieň lístia a čiara harmonogramu
  const shade = q('.shade');
  const evsBox = q('.evs');
  const fill = q('.fill');
  const evs = qa('.ev');
  let tk = false;
  const frame = () => {
    tk = false;
    const y = scrollY, vh = innerHeight;
    if (!reduce) shade.style.translate = `${Math.sin(y / 900) * 30}px ${-(y * 0.06) % 120}px`;
    if (evsBox) {
      const bb = evsBox.getBoundingClientRect();
      fill.style.height = Math.min(1, Math.max(0, (vh * 0.62 - bb.top) / bb.height)) * 100 + '%';
      evs.forEach((e) => e.classList.toggle('on', reduce || opts.preview || e.getBoundingClientRect().top + 20 < vh * 0.62));
    }
  };
  addEventListener('scroll', () => { if (!tk) { tk = true; requestAnimationFrame(frame); } }, { passive: true, signal: ac.signal });
  addEventListener('resize', frame, sig);
  frame();

  // galéria
  const gal = q('.gal');
  if (gal) {
    const gs = (dir) => gal.scrollBy({ left: dir * gal.clientWidth * 0.62, behavior: reduce ? 'auto' : 'smooth' });
    q('.gp').addEventListener('click', () => gs(-1), sig);
    q('.gn').addEventListener('click', () => gs(1), sig);
    gal.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') gs(1); if (e.key === 'ArrowLeft') gs(-1); }, sig);
  }

  // menu
  const mb = q('.mbtn'), menu = q('.menu');
  const setM = (o) => { menu.classList.toggle('on', o); mb.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; };
  mb.addEventListener('click', () => setM(!menu.classList.contains('on')), sig);
  qa('.menu a').forEach((x, i) => { x.style.transitionDelay = 0.35 + i * 0.05 + 's'; x.addEventListener('click', () => setM(false), sig); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') setM(false); }, sig);

  // RSVP
  const f = q('.tk-form'), more = q('.more'), msg = q('.msg'), ok = q('.thanks');
  f.addEventListener('change', (e) => { if (e.target.name === 'c') more.style.display = e.target.value === 'nie' ? 'none' : ''; }, sig);
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const el = f.elements, name = el.nm.value.trim(), c = f.querySelector('input[name=c]:checked');
    if (!name) { msg.textContent = 'Prosíme, napíšte svoje meno.'; el.nm.focus(); return; }
    if (!c) { msg.textContent = 'Vyberte jednu z možností.'; return; }
    const att = c.value === 'ano';
    const r = { name: name.slice(0, 120), attending: att, guests: att ? (el.pc ? +el.pc.value : 1) : 0, menu: att && el.mn ? el.mn.value : '', note: att ? el.tx.value.trim().slice(0, 1000) : '' };
    const btn = f.querySelector('.send');
    btn.disabled = true; btn.textContent = 'Odosielam…'; msg.textContent = '';
    try {
      if (opts.onRsvp) await opts.onRsvp(r);
      const first = esc(name.split(' ')[0]);
      ok.innerHTML =
        `<svg class="art draw" viewBox="0 0 80 120" style="width:56px;height:84px;color:var(--tc)" aria-hidden="true">${sprig()}</svg>` +
        (att
          ? `<h3>Ďakujeme, ${first}</h3><p class="lead">Počítame s Vami${r.guests > 1 ? ` (${r.guests} ${plural(r.guests, 'osoba', 'osoby', 'osôb')})` : ''}.${dp ? ` Tešíme sa na Vás ${dp.d}. ${MON[dp.m - 1]}.` : ''}</p>`
          : `<h3>Škoda, ${first}</h3><p class="lead">Budete nám chýbať. Ďakujeme za odpoveď.</p>`) +
        (opts.preview ? '<p class="lead" style="font-size:13px">Náhľad: odpoveď sa neuložila.</p>' : '');
      f.style.display = 'none';
      ok.classList.add('on');
      setTimeout(() => ok.querySelector('.art')?.classList.add('in'), 60);
    } catch (err) {
      console.error(err);
      msg.textContent = 'Odpoveď sa nepodarilo odoslať. Skúste to, prosím, znova.';
      btn.disabled = false; btn.textContent = 'Odoslať';
    }
  }, sig);

  return () => {
    ac.abort();
    clearInterval(timer);
    clearTimeout(t0);
    if (io) io.disconnect();
    document.body.style.overflow = '';
    root.classList.remove('t-terakota', 'js');
  };
}
