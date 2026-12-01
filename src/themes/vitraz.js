// Motív Vitráž: gotické okno z farebného skla. Pri posúvaní sa nakreslí olovené orámovanie,
// sklo sa rozžiari od spodu, dve krídla okna sa otvoria a za nimi svieti pozvánka.
// Inšpirácia: trend „renesančné a stredoveké motívy“ – vitráže, secesné kvety, zlaté detaily.
import { model, rsvpFields, photo, runtime, esc, br, para, pad, splitTitle, cap, plural, rng, MON } from './common.js';

// okno: súradnice 0..300 × 0..480, lomený oblúk
const ARCH = 'M0 480 V170 A300 300 0 0 1 150 0 A300 300 0 0 1 300 170 V480 Z';
const GLASS = {
  clear: ['#efe6cf', '#e8dcc0', '#f3ead6', '#e4d8bd'],
  rose: '#b5646b', wine: '#7d3445', ochre: '#d3a24a', sage: '#7f9a6e', moss: '#55704b', slate: '#4f6f8f', sky: '#8fb0c8', plum: '#6b4a77',
};

// jedno okno (celé) – každé krídlo ho vykreslí a zobrazí len svoju polovicu
function windowSvg(id, viewBox) {
  const r = rng(7);
  let panes = '', leads = '';
  const pane = (d, fill, k) => {
    panes += `<path d="${d}" fill="${fill}" style="--k:${k.toFixed(3)}"/>`;
    leads += `<path pathLength="1" d="${d}"/>`;
  };
  // kosoštvorcová mriežka (číre sklo s farebným lemom)
  const cw = 30, ch = 40;
  for (let j = -8; j < 18; j++) {
    for (let i = -1; i < 12; i++) {
      const cx = i * cw + (j % 2 ? cw / 2 : 0), cy = 150 + j * (ch / 2);
      const d = `M${cx} ${cy - ch / 2} L${cx + cw / 2} ${cy} L${cx} ${cy + ch / 2} L${cx - cw / 2} ${cy} Z`;
      const edge = cx < 26 || cx > 274 || cy > 452;
      const fill = edge ? [GLASS.wine, GLASS.ochre, GLASS.slate][(i + j + 30) % 3] : GLASS.clear[Math.floor(r() * 4)];
      pane(d, fill, 1 - cy / 480);
    }
  }
  // medailóny s ľaliou v každom krídle
  const lily = (x, y, s) => {
    pane(`M${x - 40 * s} ${y} A${40 * s} ${40 * s} 0 1 0 ${x + 40 * s} ${y} A${40 * s} ${40 * s} 0 1 0 ${x - 40 * s} ${y} Z`, GLASS.sky, 1 - y / 480);
    pane(`M${x} ${y + 32 * s} C${x - 4 * s} ${y + 10 * s} ${x - 2 * s} ${y - 6 * s} ${x} ${y - 14 * s} C${x + 2 * s} ${y - 6 * s} ${x + 4 * s} ${y + 10 * s} ${x} ${y + 32 * s} Z`, GLASS.moss, 1 - (y + 20) / 480);
    pane(`M${x} ${y - 10 * s} C${x - 14 * s} ${y - 24 * s} ${x - 10 * s} ${y - 36 * s} ${x} ${y - 38 * s} C${x + 10 * s} ${y - 36 * s} ${x + 14 * s} ${y - 24 * s} ${x} ${y - 10 * s} Z`, GLASS.rose, 1 - (y - 24) / 480);
    pane(`M${x} ${y - 10 * s} C${x - 22 * s} ${y - 10 * s} ${x - 30 * s} ${y - 26 * s} ${x - 26 * s} ${y - 34 * s} C${x - 16 * s} ${y - 30 * s} ${x - 6 * s} ${y - 22 * s} ${x} ${y - 10 * s} Z`, GLASS.wine, 1 - (y - 20) / 480);
    pane(`M${x} ${y - 10 * s} C${x + 22 * s} ${y - 10 * s} ${x + 30 * s} ${y - 26 * s} ${x + 26 * s} ${y - 34 * s} C${x + 16 * s} ${y - 30 * s} ${x + 6 * s} ${y - 22 * s} ${x} ${y - 10 * s} Z`, GLASS.wine, 1 - (y - 20) / 480);
    pane(`M${x} ${y + 14 * s} C${x - 18 * s} ${y + 10 * s} ${x - 28 * s} ${y + 18 * s} ${x - 30 * s} ${y + 26 * s} C${x - 18 * s} ${y + 28 * s} ${x - 8 * s} ${y + 22 * s} ${x} ${y + 14 * s} Z`, GLASS.sage, 1 - (y + 18) / 480);
    pane(`M${x} ${y + 14 * s} C${x + 18 * s} ${y + 10 * s} ${x + 28 * s} ${y + 18 * s} ${x + 30 * s} ${y + 26 * s} C${x + 18 * s} ${y + 28 * s} ${x + 8 * s} ${y + 22 * s} ${x} ${y + 14 * s} Z`, GLASS.sage, 1 - (y + 18) / 480);
  };
  lily(75, 300, 1); lily(225, 300, 1);
  // ružica v hlave oblúka (rozdelí sa medzi obe krídla)
  const rx = 150, ry = 110, R = 46;
  pane(`M${rx - R} ${ry} A${R} ${R} 0 1 0 ${rx + R} ${ry} A${R} ${R} 0 1 0 ${rx - R} ${ry} Z`, GLASS.slate, 1 - ry / 480);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2, a1 = a - 0.32, a2 = a + 0.32;
    const p1 = [rx + Math.cos(a1) * 14, ry + Math.sin(a1) * 14], p2 = [rx + Math.cos(a) * (R - 4), ry + Math.sin(a) * (R - 4)], p3 = [rx + Math.cos(a2) * 14, ry + Math.sin(a2) * 14];
    pane(`M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} Q${(rx + Math.cos(a1) * 40).toFixed(1)} ${(ry + Math.sin(a1) * 40).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)} Q${(rx + Math.cos(a2) * 40).toFixed(1)} ${(ry + Math.sin(a2) * 40).toFixed(1)} ${p3[0].toFixed(1)} ${p3[1].toFixed(1)} Z`, k % 2 ? GLASS.ochre : GLASS.rose, 1 - ry / 480);
  }
  pane(`M${rx - 12} ${ry} A12 12 0 1 0 ${rx + 12} ${ry} A12 12 0 1 0 ${rx - 12} ${ry} Z`, GLASS.ochre, 1 - ry / 480);
  // stredný stĺpik a lem oblúka
  leads += `<path pathLength="1" d="M150 0 V480" class="mull"/><path pathLength="1" d="${ARCH}" class="rim"/>`;
  return `<svg viewBox="${viewBox}" preserveAspectRatio="none" aria-hidden="true">
<defs><clipPath id="${id}"><path d="${ARCH}"/></clipPath>
<radialGradient id="${id}-g" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#fff6dc" stop-opacity=".55"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></radialGradient></defs>
<g clip-path="url(#${id})"><rect width="300" height="480" fill="#2b2230"/><g class="panes">${panes}</g><rect class="sheen" width="300" height="480" fill="url(#${id}-g)"/><g class="leads">${leads}</g></g></svg>`;
}

const QUATRE = '<svg class="vt-q" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a5 5 0 0 1 4.6 7A5 5 0 1 1 15 16.6 5 5 0 1 1 7.4 15 5 5 0 1 1 9 7.4 5 5 0 0 1 12 2z"/></svg>';
const RULE = `<div class="vt-rule" aria-hidden="true"><span></span>${QUATRE}<span></span></div>`;
const h2 = (t, script) => { const [a, b] = splitTitle(t); if (!script && !a) return `<h2 class="vt-h2 rv"><span class="scr">${esc(b)}</span></h2>`; return `<h2 class="vt-h2 rv"><span class="scr">${esc(script || a)}</span>${esc(script ? t : b)}</h2>`; };

export function renderVitraz(root, d, opts = {}) {
  const M = model(d);
  const R = runtime(root, opts);
  root.classList.add('t-vitraz', 'js');
  const card = (c) => `<div class="vt-card rv">${c.title ? `<h3>${esc(c.title)}</h3>` : ''}${c.subtitle ? `<p class="k">${esc(c.subtitle)}</p>` : ''}${c.text ? `<p>${para(c.text)}</p>` : ''}</div>`;

  root.innerHTML = `
<button class="mbtn" id="mbtn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i></button>
<nav class="menu" id="menu" aria-label="Sekcie">${M.navHtml}</nav>

<div class="vt-intro" id="intro">
<div class="vt-scene" id="scene">
<div class="vt-rays" id="rays" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
<div class="vt-win" id="win">
<div class="vt-reveal" id="reveal">
<div class="glow"></div>
<p class="r1">Budeme sa brať</p>
<p class="r2">${esc(M.a)}</p>
<p class="r3">&amp;</p>
<p class="r2">${esc(M.b)}</p>
${RULE}
${M.dp ? `<p class="r4">${pad(M.dp.d)} · ${pad(M.dp.m)} · ${M.dp.y}</p>` : ''}
${M.place ? `<p class="r5">${esc(M.place)}</p>` : ''}
</div>
<div class="vt-door l" id="dl">${windowSvg('vtl', '0 0 150 480')}</div>
<div class="vt-door r" id="dr">${windowSvg('vtr', '150 0 150 480')}</div>
<svg class="vt-frame" viewBox="-16 -16 332 512" preserveAspectRatio="none" aria-hidden="true"><path d="M-12 492 V170 A312 312 0 0 1 150 -12 A312 312 0 0 1 312 170 V492" fill="none" stroke="#c9a46a" stroke-width="3"/><path d="M-5 492 V170 A305 305 0 0 1 150 -5 A305 305 0 0 1 305 170 V492" fill="none" stroke="#c9a46a" stroke-width="1" opacity=".6"/></svg>
</div>
<div class="vt-dust" id="dust" aria-hidden="true"></div>
<button class="vt-open" id="opener" type="button">Otvoriť okno</button>
<div class="vt-cue" id="cue" aria-hidden="true">Posuňte nižšie<i></i></div>
</div>
</div>

<main class="vt-main">
<section class="vt-sec c" id="pozvanka"><div class="col">
<div class="vt-archbox rv">
<p class="vt-kick">${esc(M.inviteLines[0] || 'S láskou Vás pozývame')}</p>
<h2 class="vt-h2"><span class="scr">na našu</span>svadbu</h2>
${RULE}
${M.dp ? `<div class="vt-date"><span>${cap(M.dayName)}</span><b>${M.dp.d}</b><span>${cap(MON[M.dp.m - 1])}</span></div><p class="vt-kick">${M.dp.y}${M.time ? ` · o ${esc(M.time)}` : ''}</p>` : ''}
${M.place ? `<p class="vt-place">${M.placeLabel ? `<small>${esc(M.placeLabel)}</small>` : ''}${esc(M.place)}</p>` : ''}
</div>
</div></section>

${M.showStory ? `<section class="vt-sec alt" id="pribeh"><div class="col">
${h2(M.st.title)}
${M.st.text ? `<p class="lead c rv">${para(M.st.text)}</p>` : ''}
${M.stItems.length ? `<ol class="vt-story">${M.stItems.map((s) => `<li class="rv">${QUATRE}<b>${esc(s.year)}</b><p>${br(s.text)}</p></li>`).join('')}</ol>` : ''}
</div></section>` : ''}

${M.wed ? `<section class="vt-sec c"><div class="col">
<h2 class="vt-h2 rv"><span class="scr">do svadby</span>zostáva</h2>
<div class="vt-cd rv" id="cd"></div>
</div></section>` : ''}

<section class="vt-sec alt" id="rsvp"><div class="col">
<h2 class="vt-h2 c rv"><span class="scr">prídete?</span>Potvrdenie účasti</h2>
<p class="lead c rv">${M.deadlineText}</p>
<div class="vt-form rv">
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

${M.showSchedule ? `<section class="vt-sec" id="program"><div class="col">
${h2(M.sc.title, 'priebeh dňa')}
<ol class="vt-tl" id="tl"><span class="line"><span class="fill" id="fill"></span></span>${M.items.map((s) => `<li class="ev">${QUATRE}<b>${esc(s.time)}</b><span>${esc(s.title)}</span></li>`).join('')}</ol>
${M.sc.note ? `<p class="lead c rv">${br(M.sc.note)}</p>` : ''}
</div></section>` : ''}

${M.sections.map((s, n) => `<section class="vt-sec c${n % 2 ? '' : ' alt'}" id="s-${s.i}"><div class="col">
${h2(s.title)}
${s.text ? `<p class="lead rv">${para(s.text)}</p>` : ''}
${s.cards.length ? `<div class="vt-cards">${s.cards.map(card).join('')}</div>` : ''}
</div></section>`).join('')}

${M.showGallery ? `<section class="vt-sec c" id="fotky"><div class="col">
${h2(M.ga.title)}
${M.ga.text ? `<p class="lead rv">${para(M.ga.text)}</p>` : ''}
<div class="gal" id="gal" tabindex="0" aria-label="Galéria, posúvajte do strán">${M.photos.map((p, i) => `<div class="ga">${photo(p, i, { top: ['#e9dfc8', '#d9c4c0', '#cfd8de'], bottom: ['#7d3445', '#4f6f8f', '#55704b'], figure: '#2b2230', vb: '300 420', id: 'vtg' })}${p.caption ? `<span>${esc(p.caption)}</span>` : ''}</div>`).join('')}</div>
<div class="gnav"><button type="button" id="gp" aria-label="Predchádzajúca fotka">&#8592;</button><button type="button" id="gn" aria-label="Ďalšia fotka">&#8594;</button></div>
</div></section>` : ''}

<footer class="vt-sec vt-foot c" id="kontakt"><div class="col">
<div class="vt-rose" aria-hidden="true">${QUATRE}</div>
<h2 class="vt-h2 rv"><span class="scr">${esc(M.co.title || 'Tešíme sa na Vás')}</span>${esc(M.a)} &amp; ${esc(M.b)}</h2>
${M.co.text ? `<p class="rv">${para(M.co.text)}</p>` : ''}
${M.co.footnote ? `<p class="rv">${br(M.co.footnote)}</p>` : ''}
<small>Pozvánka od <a href="/" style="color:inherit">ÁNO, prídem</a></small>
</div></footer>
</main>`;

  const { $, reduce } = R;
  const preview = !!opts.preview;
  const intro = $('intro'), scene = $('scene'), win = $('win'), dl = $('dl'), dr = $('dr'), rays = $('rays'), reveal = $('reveal'), dust = $('dust'), opener = $('opener'), cue = $('cue'), mbtn = $('mbtn');
  const frameSvg = win.querySelector('.vt-frame');

  // prach v lúčoch svetla
  { const r = rng(4); for (let i = 0; i < 28; i++) { const e = document.createElement('i'); e.style.left = (20 + r() * 60).toFixed(1) + '%'; e.style.top = (10 + r() * 80).toFixed(1) + '%'; e.style.animationDelay = (-r() * 9).toFixed(1) + 's'; e.style.animationDuration = (7 + r() * 6).toFixed(1) + 's'; e.style.setProperty('--s', (0.5 + r()).toFixed(2)); dust.appendChild(e); } }

  const cl = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

  function glass(p) {
    // 1) olovo sa nakreslí, 2) sklo sa rozžiari zdola nahor
    scene.style.setProperty('--dp', (0.18 + 0.82 * ease(cl(p, 0, 0.2))).toFixed(3));
    scene.style.setProperty('--fp', (cl(p, 0.08, 0.36) * 1.25).toFixed(3));
    const lit = cl(p, 0.14, 0.4);
    scene.style.setProperty('--lit', lit.toFixed(3));
    // 3) krídla sa otvoria
    const o = ease(cl(p, 0.38, 0.62));
    dl.style.transform = `rotateY(${-84 * o}deg)`;
    dr.style.transform = `rotateY(${84 * o}deg)`;
    dl.style.filter = dr.style.filter = `brightness(${1 - o * 0.45})`;
    rays.style.opacity = (lit * 0.45 + o * 0.55).toFixed(3);
    dust.style.opacity = (o * (1 - cl(p, 0.8, 0.95))).toFixed(3);
    reveal.style.setProperty('--o', o.toFixed(3));
    // 4) priblíženie cez okno
    const z = ease(cl(p, 0.62, 0.94));
    const target = Math.min((innerWidth * 0.94) / win.offsetWidth, (innerHeight * 0.9) / win.offsetHeight, 2.4);
    win.style.transform = `scale(${1 + (target - 1) * z})`;
    const fo = 1 - cl(p, 0.62, 0.8);
    dl.style.opacity = dr.style.opacity = fo.toFixed(3);
    frameSvg.style.opacity = fo.toFixed(3);
    opener.style.opacity = 1 - cl(p, 0, 0.06);
    opener.style.pointerEvents = p > 0.04 ? 'none' : '';
    cue.style.opacity = 1 - cl(p, 0, 0.06);
    mbtn.classList.toggle('show', p > 0.95);
  }
  R.on(opener, 'click', () => scrollTo({ top: intro.offsetTop + intro.offsetHeight - innerHeight, behavior: reduce ? 'auto' : 'smooth' }));

  R.countdown(M, (Dd, Hh, Mi) => {
    $('cd').innerHTML = [[Dd, 'deň', 'dni', 'dní'], [Hh, 'hodina', 'hodiny', 'hodín'], [Mi, 'minúta', 'minúty', 'minút']]
      .map(([v, a, b, c]) => `<div class="pane"><b>${v}</b><span>${plural(v, a, b, c)}</span></div>`).join('');
  }, () => { $('cd').innerHTML = '<div class="pane"><b>Už sme svoji</b></div>'; });

  R.reveal('.rv');
  const tl = $('tl'), fill = $('fill');
  const evs = R.qa('.ev');
  R.onScroll(() => {
    const vh = innerHeight;
    if (reduce) glass(1); else { const r = intro.getBoundingClientRect(); glass(cl(-r.top, 0, intro.offsetHeight - vh)); }
    if (tl) { const bx = tl.getBoundingClientRect(); fill.style.height = (preview ? 1 : cl(vh * 0.62 - bx.top, 0, bx.height)) * 100 + '%'; }
    evs.forEach((e) => e.classList.toggle('on', preview || reduce || e.getBoundingClientRect().top + e.offsetHeight / 2 < vh * 0.62));
  });

  R.menu({ delay: 0.1 });
  R.gallery(0.7);
  R.rsvp(M, (yes, first, r) => `<div class="scr">${yes ? 'ďakujeme' : 'škoda'}</div><h3>${first}</h3><p class="lead">${R.thanksText(M, yes, r)}</p>`);

  return R.cleanup(() => root.classList.remove('t-vitraz', 'js'));
}
