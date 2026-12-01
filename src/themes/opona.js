// Motív Opona: divadelná premiéra. Zamatová opona sa pri posúvaní roztiahne a uviaže do strán,
// reflektor osvetlí program večera a na javisko padajú lupene.
// Inšpirácia: trendy „labute a balet“ a „sofistikované farby“ (púdrová, šampanské, bordová).
import { model, rsvpFields, photo, runtime, esc, br, para, pad, splitTitle, cap, plural, rng, MON } from './common.js';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
const STAR = '<svg class="op-star" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1l2.2 6.8H19l-5.5 4 2.1 6.7L10 14.4l-5.6 4.1 2.1-6.7L1 7.8h6.8z"/></svg>';
const RULE = `<div class="op-rule" aria-hidden="true"><span></span>${STAR}<span></span></div>`;
const h2 = (t, script) => {
  const [a, b] = splitTitle(t);
  if (!script && !a) return `<h2 class="op-h2 rv"><span class="scr">${esc(b)}</span></h2>`;
  return `<h2 class="op-h2 rv"><span class="scr">${esc(script || a)}</span>${esc(script ? t : b)}</h2>`;
};
const initial = (s) => (s || '').trim().charAt(0).toUpperCase();

export function renderOpona(root, d, opts = {}) {
  const M = model(d);
  const R = runtime(root, opts);
  root.classList.add('t-opona', 'js');
  const card = (c) => `<div class="op-card rv">${c.title ? `<h3>${esc(c.title)}</h3>` : ''}${c.subtitle ? `<p class="k">${esc(c.subtitle)}</p>` : ''}${c.text ? `<p>${para(c.text)}</p>` : ''}</div>`;
  const curtain = (side) => `<div class="op-cur ${side}" id="c${side}"><div class="fab"></div><div class="hem"></div></div>`;

  root.innerHTML = `
<button class="mbtn" id="mbtn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i></button>
<nav class="menu" id="menu" aria-label="Sekcie">${M.navHtml}</nav>

<div class="op-intro" id="intro">
<div class="op-scene" id="scene">
<div class="op-wall" aria-hidden="true"></div>
<div class="op-floor" aria-hidden="true"></div>
<div class="op-spot" id="spot" aria-hidden="true"></div>
<div class="op-bill" id="bill">
<p class="b0">Svadobná premiéra</p>
${RULE}
<p class="b1">V hlavných úlohách</p>
<p class="b2">${esc(M.a)}</p>
<p class="b3">a</p>
<p class="b2">${esc(M.b)}</p>
${RULE}
${M.dp ? `<p class="b4">${pad(M.dp.d)}. ${pad(M.dp.m)}. ${M.dp.y}${M.time ? ` · ${esc(M.time)}` : ''}</p>` : ''}
${M.place ? `<p class="b5">${esc(M.place)}</p>` : ''}
</div>
<div class="op-petals" id="petals" aria-hidden="true"></div>
${curtain('l')}${curtain('r')}
<div class="op-val" aria-hidden="true"><div class="sw"></div><div class="medal"><span>${esc(initial(M.a))}</span><i>&amp;</i><span>${esc(initial(M.b))}</span></div></div>
<div class="op-rope l" id="rl" aria-hidden="true"><i></i></div><div class="op-rope r" id="rr" aria-hidden="true"><i></i></div>
<button class="op-open" id="opener" type="button">Zdvihnúť oponu</button>
<div class="op-cue" id="cue" aria-hidden="true">Posuňte nižšie<i></i></div>
</div>
</div>

<main class="op-main">
<section class="op-sec c" id="pozvanka"><div class="col">
<div class="op-program rv">
<p class="op-kick">${esc(M.inviteLines[0] || 'S láskou Vás pozývame')}</p>
<h2 class="op-h2"><span class="scr">na našu</span>svadbu</h2>
${RULE}
${M.dp ? `<div class="op-date"><span>${cap(M.dayName)}</span><b>${M.dp.d}</b><span>${cap(MON[M.dp.m - 1])}</span></div><p class="op-kick">${M.dp.y}${M.time ? ` · o ${esc(M.time)}` : ''}</p>` : ''}
${M.place ? `<p class="op-place">${M.placeLabel ? `<small>${esc(M.placeLabel)}</small>` : ''}${esc(M.place)}</p>` : ''}
</div>
</div></section>

${M.showStory ? `<section class="op-sec alt" id="pribeh"><div class="col">
${h2(M.st.title)}
${M.st.text ? `<p class="lead c rv">${para(M.st.text)}</p>` : ''}
${M.stItems.length ? `<ol class="op-story">${M.stItems.map((s, i) => `<li class="rv"><em>Scéna ${ROMAN[i] || i + 1}</em><b>${esc(s.year)}</b><p>${br(s.text)}</p></li>`).join('')}</ol>` : ''}
</div></section>` : ''}

${M.wed ? `<section class="op-sec c"><div class="col">
<h2 class="op-h2 rv"><span class="scr">do premiéry</span>zostáva</h2>
<div class="op-ticket op-cdt rv"><div class="op-cd" id="cd"></div><div class="stub"><span>Vstupenka</span><b>${M.dp ? `${pad(M.dp.d)}/${pad(M.dp.m)}` : ''}</b></div></div>
</div></section>` : ''}

<section class="op-sec alt" id="rsvp"><div class="col">
<h2 class="op-h2 c rv"><span class="scr">rezervácia miesta</span>Potvrdenie účasti</h2>
<p class="lead c rv">${M.deadlineText}</p>
<div class="op-form rv">
<form id="f" novalidate>
<p class="op-kick c">Vstupenka pre hostí</p>
<h3>${esc(M.rv.question || 'Zúčastníte sa?')}</h3>
${M.dp ? `<p class="when">${cap(M.dayName)} ${M.dateLong}</p>` : ''}
${rsvpFields(M)}
<button class="send" type="submit">Odoslať odpoveď</button>
<div class="msg" id="msg" role="alert"></div>
</form>
<div class="thanks" id="ok" role="status"></div>
</div>
</div></section>

${M.showSchedule ? `<section class="op-sec" id="program"><div class="col">
${h2(M.sc.title, 'program večera')}
<ol class="op-acts">${M.items.map((s, i) => `<li class="ev rv"><span class="n">${ROMAN[i] || i + 1}.</span><b>${esc(s.time)}</b><span class="t">${esc(s.title)}</span></li>`).join('')}</ol>
${M.sc.note ? `<p class="lead c rv">${br(M.sc.note)}</p>` : ''}
</div></section>` : ''}

${M.sections.map((s, n) => `<section class="op-sec c${n % 2 ? '' : ' alt'}" id="s-${s.i}"><div class="col">
${h2(s.title)}
${s.text ? `<p class="lead rv">${para(s.text)}</p>` : ''}
${s.cards.length ? `<div class="op-cards">${s.cards.map(card).join('')}</div>` : ''}
</div></section>`).join('')}

${M.showGallery ? `<section class="op-sec c" id="fotky"><div class="col">
${h2(M.ga.title)}
${M.ga.text ? `<p class="lead rv">${para(M.ga.text)}</p>` : ''}
<div class="gal" id="gal" tabindex="0" aria-label="Galéria, posúvajte do strán">${M.photos.map((p, i) => `<div class="ga">${photo(p, i, { top: ['#f3e0dc', '#ead7bd', '#e6d3d8'], bottom: ['#8e2f45', '#b98f52', '#7b6166'], figure: '#3a2328', vb: '300 420', id: 'opg' })}${p.caption ? `<span>${esc(p.caption)}</span>` : ''}</div>`).join('')}</div>
<div class="gnav"><button type="button" id="gp" aria-label="Predchádzajúca fotka">&#8592;</button><button type="button" id="gn" aria-label="Ďalšia fotka">&#8594;</button></div>
</div></section>` : ''}

<footer class="op-sec op-foot c" id="kontakt"><div class="col">
<p class="op-kick">Opona padá, zábava začína</p>
<h2 class="op-h2 rv"><span class="scr">${esc(M.co.title || 'Tešíme sa na Vás')}</span>${esc(M.a)} &amp; ${esc(M.b)}</h2>
${M.co.text ? `<p class="rv">${para(M.co.text)}</p>` : ''}
${M.co.footnote ? `<p class="rv">${br(M.co.footnote)}</p>` : ''}
<small>Pozvánka od <a href="/" style="color:inherit">ÁNO, prídem</a></small>
</div></footer>
</main>`;

  const { $, reduce } = R;
  const intro = $('intro'), scene = $('scene'), cl_ = $('cl'), cr = $('cr'), bill = $('bill'), spot = $('spot'), petals = $('petals'), rl = $('rl'), rr = $('rr'), opener = $('opener'), cue = $('cue'), mbtn = $('mbtn');

  // lupene, ktoré padajú na javisko po zdvihnutí opony
  { const r = rng(11); for (let i = 0; i < 26; i++) { const e = document.createElement('i'); e.style.left = (8 + r() * 84).toFixed(1) + '%'; e.style.animationDelay = (-r() * 10).toFixed(1) + 's'; e.style.animationDuration = (7 + r() * 6).toFixed(1) + 's'; e.style.setProperty('--s', (0.6 + r() * 0.8).toFixed(2)); e.style.setProperty('--x', ((r() - 0.5) * 80).toFixed(0) + 'px'); e.style.setProperty('--h', r() > 0.5 ? '#e9b8bd' : '#f6e3dc'); petals.appendChild(e); } }

  const cl = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

  function stage(p) {
    // 1) svetlá v sále zhasnú, reflektor sa zapne na oponu
    const dim = cl(p, 0, 0.14);
    scene.style.setProperty('--dim', dim.toFixed(3));
    // 2) opona sa roztiahne a uviaže do strán
    const o = ease(cl(p, 0.12, 0.6));
    scene.style.setProperty('--o', o.toFixed(3));
    cl_.style.transform = `translateX(${-o * 8}%) scaleX(${1 - o * 0.7})`;
    cr.style.transform = `translateX(${o * 8}%) scaleX(${1 - o * 0.7})`;
    const tie = cl(p, 0.44, 0.6);
    rl.style.opacity = rr.style.opacity = tie.toFixed(3);
    // 3) program večera sa vysunie z javiska
    const b = ease(cl(p, 0.36, 0.74));
    const z = ease(cl(p, 0.74, 0.96));
    bill.style.transform = `translate(-50%, ${(1 - b) * 26}%) scale(${0.86 + b * 0.14 + z * 0.12})`;
    bill.style.opacity = (0.15 + b * 0.85).toFixed(3);
    spot.style.opacity = (dim * 0.55 + b * 0.45).toFixed(3);
    petals.style.opacity = (cl(p, 0.5, 0.7) * (1 - cl(p, 0.94, 1) * 0.6)).toFixed(3);
    opener.style.opacity = 1 - cl(p, 0, 0.06);
    opener.style.pointerEvents = p > 0.04 ? 'none' : '';
    cue.style.opacity = 1 - cl(p, 0, 0.06);
    mbtn.classList.toggle('show', p > 0.95);
  }
  R.on(opener, 'click', () => R.glide(intro.offsetTop + intro.offsetHeight - innerHeight, 6000));

  R.countdown(M, (Dd, Hh, Mi) => {
    $('cd').innerHTML = [[Dd, 'deň', 'dni', 'dní'], [Hh, 'hodina', 'hodiny', 'hodín'], [Mi, 'minúta', 'minúty', 'minút']]
      .map(([v, a, b, c]) => `<div><b>${v}</b><span>${plural(v, a, b, c)}</span></div>`).join('');
  }, () => { $('cd').innerHTML = '<div><b>Premiéra sa konala</b></div>'; });

  R.reveal('.rv');
  R.onScroll(() => {
    if (reduce) stage(1); else { const r = intro.getBoundingClientRect(); stage(cl(-r.top, 0, intro.offsetHeight - innerHeight)); }
  });

  R.menu({ delay: 0.1 });
  R.gallery(0.7);
  R.rsvp(M, (yes, first, r) => `<div class="scr">${yes ? 'bravo' : 'škoda'}</div><h3>${first}</h3><p class="lead">${R.thanksText(M, yes, r)}</p>`);

  return R.cleanup(() => root.classList.remove('t-opona', 'js'));
}
