// Motív Riviéra: majolikové kachličky, citróny, oblúkové okno s morom.
import { model, rsvpFields, photo, runtime, esc, br, para, pad, splitTitle, cap, plural, MON } from './common.js';

const TILE = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 84 84'><rect width='84' height='84' fill='#1c3fc4'/><rect x='1' y='1' width='82' height='82' fill='none' stroke='#fff' stroke-opacity='.25'/><path d='M42 10 C52 26 58 32 74 42 C58 52 52 58 42 74 C32 58 26 52 10 42 C26 32 32 26 42 10Z' fill='#fff' fill-opacity='.92'/><path d='M42 22 C48 32 52 36 62 42 C52 48 48 52 42 62 C36 52 32 48 22 42 C32 36 36 32 42 22Z' fill='#1c3fc4'/><circle cx='42' cy='42' r='7' fill='#f6c21c'/><path d='M0 0 Q12 4 14 14 Q4 12 0 0Z M84 0 Q72 4 70 14 Q80 12 84 0Z M0 84 Q12 80 14 70 Q4 72 0 84Z M84 84 Q72 80 70 70 Q80 72 84 84Z' fill='#fff' fill-opacity='.85'/></svg>`;

const branch = () => {
  let s = '<path d="M0 10 Q80 30 150 90 T220 190" fill="none" stroke="#5a4a2a" stroke-width="5" stroke-linecap="round"/>';
  const lv = [[30, 16, 20], [58, 26, -30], [85, 44, 40], [110, 60, -20], [140, 86, 50], [160, 110, -10], [185, 140, 60], [200, 165, 10]];
  lv.forEach(([x, y, a], i) => (s += `<use href="#rv-leaf" transform="translate(${x} ${y}) rotate(${a + (i % 2 ? -60 : 20)}) scale(${1.1 + (i % 3) * 0.15})"/>`));
  [[96, 72], [150, 112], [64, 44], [192, 170]].forEach(([x, y], i) => (s += `<use href="#rv-lemon" transform="translate(${x} ${y + 16}) rotate(${70 + i * 12}) scale(${1.15 - (i % 2) * 0.15})"/>`));
  return s;
};

const PICS = ['city', 'tram', 'ring', 'heart'];
const pic = (k) => {
  const bg = { city: '#dfe9ff', tram: '#ffe9a8', ring: '#2f5be0', heart: '#f6c21c' }[k];
  let g = '';
  if (k === 'city') {
    for (let i = 0; i < 8; i++) { const h = 30 + ((i * 37) % 50); g += `<rect x="${i * 40}" y="${150 - h}" width="34" height="${h}" fill="#1c3fc4" opacity="${0.5 + (i % 3) * 0.2}"/>`; }
    g += '<circle cx="240" cy="60" r="24" fill="#f6c21c"/>';
  }
  if (k === 'tram') g = '<rect x="70" y="70" width="160" height="70" rx="10" fill="#f6c21c" stroke="#0f1c4d" stroke-width="3"/><rect x="88" y="84" width="34" height="28" fill="#fff"/><rect x="134" y="84" width="34" height="28" fill="#fff"/><rect x="180" y="84" width="34" height="28" fill="#fff"/><path d="M150 70 L150 30 L200 20" stroke="#0f1c4d" stroke-width="3" fill="none"/><path d="M0 150 H300" stroke="#0f1c4d" stroke-width="4"/>';
  if (k === 'ring') g = '<rect y="110" width="300" height="60" fill="#1c3fc4"/><circle cx="150" cy="110" r="40" fill="#f6c21c"/><circle cx="150" cy="78" r="26" fill="none" stroke="#fff" stroke-width="7"/><path d="M140 52 L150 40 L160 52 L150 58Z" fill="#fff"/>';
  if (k === 'heart') g = '<path d="M150 140 C90 100 80 60 115 50 C135 45 148 60 150 70 C152 60 165 45 185 50 C220 60 210 100 150 140Z" fill="#1c3fc4"/>';
  return `<svg viewBox="0 0 300 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="170" fill="${bg}"/>${g}</svg>`;
};

const IC = {
  pin: '<path d="M12 22s7-7 7-12a7 7 0 1 0-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  glass: '<path d="M8 3h8l-1 7a3 3 0 0 1-6 0zM12 13v7M8 21h8"/>',
  car: '<path d="M5 16V11l2-5h10l2 5v5M3 16h18M7 19v-3M17 19v-3"/>',
  bed: '<path d="M3 18V7M3 13h18v5M21 13a4 4 0 0 0-4-4h-6v4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  shoe: '<path d="M3 17h18v-2l-7-3-3-5H6l-3 7z"/>',
  star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
  plane: '<path d="M22 12 3 4l4 8-4 8z M7 12h8"/>',
  gift: '<rect x="3" y="9" width="18" height="12" rx="1"/><path d="M3 13h18M12 9v12M12 9C10 4 6 5 7 8c1 2 5 1 5 1zm0 0c2-5 6-4 5-1-1 2-5 1-5 1z"/>',
};
const ICONS = Object.keys(IC);
const h2em = (t) => { const [a, b] = splitTitle(t); return a ? `${esc(a)} <em>${esc(b)}</em>` : `<em>${esc(b)}</em>`; };

export function renderRiviera(root, d, opts = {}) {
  const M = model(d);
  const R = runtime(root, opts);
  const dark = (i) => i % 2 === 0; // sekcie sa striedajú biela / modrá
  root.classList.add('t-riviera', 'js');
  root.style.setProperty('--tile', `url("data:image/svg+xml,${encodeURIComponent(TILE)}")`);

  const card = (c, i, blue) => `<div class="ic rv"><span class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="${blue ? '#0f1c4d' : '#fff'}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[ICONS[i % ICONS.length]]}</svg></span>${c.title ? `<h3>${esc(c.title)}</h3>` : ''}${c.subtitle ? `<p class="k">${esc(c.subtitle)}</p>` : ''}${c.text ? `<p>${para(c.text)}</p>` : ''}</div>`;

  root.innerHTML = `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<g id="rv-lemon"><ellipse cx="0" cy="0" rx="17" ry="13" fill="#f6c21c"/><ellipse cx="-4" cy="-4" rx="8" ry="4" fill="#ffe27a" opacity=".8"/><circle cx="17" cy="0" r="3" fill="#e0a800"/></g>
<g id="rv-leaf"><path d="M0 0 Q18 -12 38 0 Q18 12 0 0Z" fill="#3f7a3a"/><path d="M2 0 H34" stroke="#2c5a28" stroke-width="1.2"/></g>
</defs></svg>
<button class="mbtn" id="mbtn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i></button>
<nav class="menu tiles" id="menu" aria-label="Sekcie">${M.navHtml}</nav>
<header class="hero tiles" id="hero">
<svg class="branch a" id="ba" viewBox="0 0 230 200" aria-hidden="true">${branch()}</svg>
<div class="arch" id="arch"><div class="win">
<svg viewBox="0 0 300 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><linearGradient id="rv-sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#dfe9ff"/><stop offset="1" stop-color="#b9ceff"/></linearGradient></defs>
<rect width="300" height="440" fill="url(#rv-sk)"/>
<circle id="sun" cx="150" cy="330" r="46" fill="#f6c21c" opacity=".9"/>
<rect y="330" width="300" height="110" fill="#2f5be0"/>
<g fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7">${(() => { let w = ''; for (let i = 0; i < 6; i++) { const y = 346 + i * 15, o = i % 2 ? 18 : 0; let p = `M${-20 + o} ${y}`; for (let x = -20 + o; x < 320; x += 36) p += ' q9 -5 18 0 q9 5 18 0'; w += `<path d="${p}" opacity="${0.9 - i * 0.12}"/>`; } return w; })()}</g>
<path d="M0 330 Q40 300 80 318 T160 312 L160 330Z" fill="#9fb4ec"/><path d="M210 330 Q240 296 300 306 V330Z" fill="#9fb4ec"/>
</svg>
<div class="names"><small>Svadba</small><h1>${esc(M.a)}<i>&amp;</i>${esc(M.b)}</h1>${M.invite ? `<p>${esc(M.inviteLines.join(' '))}</p>` : ''}</div>
</div></div>
<svg class="branch b" id="bb" viewBox="0 0 230 200" aria-hidden="true"><g transform="translate(230 200) scale(-1 -1)">${branch()}</g></svg>
<div class="scroll" aria-hidden="true"><b></b>Posuňte nižšie</div>
</header>

<section class="band c" id="pozvanka"><div class="col">
<h2 class="rv">Zachráňte si <em>dátum</em></h2>
${M.dp ? `<div class="dtiles">
<div class="tile rv"><b>${pad(M.dp.d)}</b><span>deň</span></div>
<div class="tile rv"><b>${pad(M.dp.m)}</b><span>${MON[M.dp.m - 1]}</span></div>
<div class="tile wide rv"><b>${M.dp.y}</b><span>${M.dayName}${M.time ? ` · ${esc(M.time)}` : ''}</span></div>
</div>` : ''}
${M.place ? `<div class="place rv d1">${M.placeLabel ? `<span class="sub">${esc(M.placeLabel)}</span>` : ''}<b>${esc(M.place)}</b></div>` : ''}
</div></section>

${M.showStory ? `<section class="band c" id="pribeh" style="padding-top:20px"><div class="col">
<h2 class="rv">${h2em(M.st.title)}</h2>
${M.st.text ? `<p class="sub rv d1">${para(M.st.text)}</p>` : ''}
${M.stItems.length ? `<div class="pols">${M.stItems.map((s, i) => `<div class="pol rv"><div class="pic">${pic(PICS[i % 4])}</div><b>${esc(s.year)}</b><p>${br(s.text)}</p></div>`).join('')}</div>` : ''}
</div></section>` : ''}

${M.wed ? `<section class="band tiles cdband"><div class="col"><div class="cdcard rv"><div class="lab">Do svadby zostáva</div><div class="cd" id="cd">${['d', 'h', 'm'].map((k) => `<div><b id="cd${k}">0</b><span id="cl${k}"></span></div>`).join('')}</div></div></div></section>` : ''}

<section class="band" id="rsvp"><div class="col">
<h2 class="rv c">Príde<em>te?</em></h2>
<p class="sub rv d1 c">${M.deadlineText}</p>
<div class="card rv">
<div class="stamp" aria-hidden="true"><svg viewBox="0 0 60 74"><rect width="60" height="74" fill="#1c3fc4"/><circle cx="30" cy="40" r="14" fill="#f6c21c"/><path d="M0 52 Q15 46 30 52 T60 52 V74 H0Z" fill="#2f5be0"/><path d="M0 58 Q15 52 30 58 T60 58" stroke="#fff" fill="none" stroke-width="1.5"/><text x="30" y="16" text-anchor="middle" fill="#fff" font-size="9" font-family="Outfit">${M.dp ? M.dp.y : 'ÁNO'}</text></svg></div>
<form id="f" novalidate>
<h3>${esc(M.rv.question || 'Zúčastníte sa?')}</h3>
<p class="when">${M.dp ? `${cap(M.dayName)} ${M.dateLong}` : ''}${M.place ? `${M.dp ? ', ' : ''}${esc(M.place)}` : ''}</p>
${rsvpFields(M)}
<button class="send" type="submit" id="send">Odoslať pohľadnicu <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg></button>
<div class="msg" id="msg" role="alert"></div>
</form>
<div class="thanks" id="ok" role="status"></div>
</div>
</div></section>

${M.showSchedule ? `<section class="band bluebg" id="program"><div class="col">
<h2 class="rv c">${h2em(M.sc.title)}</h2>
<div class="route" id="route"><svg class="path" id="rpath" aria-hidden="true"></svg>${M.items.map((s, i) => `<div class="stop ${i % 2 ? 'r' : 'l'}"><span class="pin"></span><div class="bub"><b>${esc(s.time)}</b><span>${esc(s.title)}</span></div></div>`).join('')}</div>
${M.sc.note ? `<p class="note rv">${br(M.sc.note)}</p>` : ''}
</div></section>` : ''}

${M.sections.map((s, n) => {
  const blue = !dark(n);
  return `<section class="band c${blue ? ' bluebg' : ''}" id="s-${s.i}"><div class="col">
<h2 class="rv">${h2em(s.title)}</h2>
${s.text ? `<p class="sub rv d1">${para(s.text)}</p>` : ''}
${s.cards.length ? `<div class="cards">${s.cards.map((c, i) => card(c, n * 3 + i, blue)).join('')}</div>` : ''}
</div></section>`;
}).join('')}

${M.showGallery ? `<section class="band c" id="fotky" style="padding-top:20px"><div class="col">
<h2 class="rv">${h2em(M.ga.title)}</h2>
${M.ga.text ? `<p class="sub rv d1">${para(M.ga.text)}</p>` : ''}
<div class="gal" id="gal" tabindex="0" aria-label="Galéria, posúvajte do strán">${M.photos.map((p, i) => `<div class="ga">${photo(p, i, { top: ['#9fb4ec', '#dfe9ff', '#fff2c2', '#2f5be0', '#1c3fc4', '#dfe9ff'], bottom: ['#1c3fc4', '#2f5be0', '#f6c21c', '#0f1c4d', '#f6c21c', '#3f7a3a'], figure: '#0f1c4d', id: 'rvg' })}${p.caption ? `<span>${esc(p.caption)}</span>` : ''}</div>`).join('')}</div>
<div class="gnav"><button type="button" id="gp" aria-label="Predchádzajúca fotka">&#8592;</button><button type="button" id="gn" aria-label="Ďalšia fotka">&#8594;</button></div>
</div></section>` : ''}

<footer class="foot tiles" id="kontakt"><div class="col"><div class="box rv">
<h2>${h2em(M.co.title)}</h2>
${M.co.text ? `<p>${para(M.co.text)}</p>` : ''}
${M.co.footnote ? `<p>${br(M.co.footnote)}</p>` : ''}
<small>Pozvánka od <a href="/" style="color:inherit">ÁNO, prídem</a></small>
</div></div></footer>`;

  const { $, reduce } = R;

  // harmonogram: cesta medzi zastávkami
  const route = $('route');
  const stops = R.qa('.stop');
  let pdraw = null, plen = 0;
  if (route) {
    const rp = $('rpath');
    const drawPath = () => {
      const W = route.clientWidth, H = route.clientHeight, cx = W / 2;
      let p = `M${cx} 0`;
      stops.forEach((s, i) => {
        const y = s.offsetTop + s.offsetHeight / 2, py = i ? stops[i - 1].offsetTop + stops[i - 1].offsetHeight / 2 : 0, amp = (i % 2 ? -1 : 1) * W * 0.18;
        p += ` C${cx + amp} ${py + (y - py) * 0.35}, ${cx - amp} ${py + (y - py) * 0.65}, ${cx} ${y}`;
      });
      p += ` L${cx} ${H}`;
      rp.setAttribute('viewBox', `0 0 ${W} ${H}`);
      rp.innerHTML = `<path d="${p}" fill="none" stroke="#ffffff38" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/><path id="pd" d="${p}" fill="none" stroke="#f6c21c" stroke-width="4" stroke-linecap="round"/>`;
      pdraw = $('pd'); plen = pdraw.getTotalLength(); pdraw.style.strokeDasharray = plen; pdraw.style.strokeDashoffset = plen;
    };
    R.observe(new ResizeObserver(drawPath)).observe(route);
  }

  // odpočet s preklápaním čísel
  R.countdown(M, (D, H, Mi) => {
    [['d', D, 'deň', 'dni', 'dní'], ['h', H, 'hodina', 'hodiny', 'hodín'], ['m', Mi, 'minúta', 'minúty', 'minút']].forEach(([k, v, a, b, c]) => {
      const el = $('cd' + k);
      if (el.textContent !== String(v)) { el.textContent = v; if (!reduce) { el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip'); } }
      $('cl' + k).textContent = plural(v, a, b, c);
    });
  }, () => { $('cd').innerHTML = '<div style="grid-column:1/-1"><b>Už sme svoji</b></div>'; }, 15000);

  R.reveal('.rv', { threshold: 0.18 });
  if (opts.preview) stops.forEach((s) => s.classList.add('on'));

  const arch = $('arch'), sun = $('sun'), ba = $('ba'), bb = $('bb');
  R.onScroll(() => {
    const y = scrollY, vh = innerHeight;
    if (!reduce && y < vh * 1.2) { const p = y / vh; arch.style.transform = `translateY(${y * 0.25}px) scale(${1 - p * 0.08})`; sun.setAttribute('cy', 330 - p * 120); ba.style.translate = `${-p * 80}px ${-p * 60}px`; bb.style.translate = `${p * 80}px ${p * 40}px`; }
    if (pdraw) { const bx = route.getBoundingClientRect(), pr = Math.min(1, Math.max(0, (vh * 0.62 - bx.top) / bx.height)); pdraw.style.strokeDashoffset = plen * (1 - pr); }
    if (!opts.preview) stops.forEach((s) => s.classList.toggle('on', reduce || s.getBoundingClientRect().top + s.offsetHeight / 2 < vh * 0.62));
  });

  R.menu({ delay: 0.15 });
  R.gallery(0.64);
  R.rsvp(M, (yes, first, r) => yes
    ? `<h3>Ďakujeme, ${first}</h3><p class="when">Pohľadnica dorazila. ${R.thanksText(M, yes, r)}</p>`
    : `<h3>Škoda, ${first}</h3><p class="when">${R.thanksText(M, yes, r)}</p>`,
  { before: () => new Promise((res) => { $('send').classList.add('fly'); setTimeout(res, reduce ? 0 : 550); }) });

  return R.cleanup(() => { root.classList.remove('t-riviera', 'js'); root.style.removeProperty('--tile'); });
}
