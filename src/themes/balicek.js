// Motív Balíček: darčeková krabica so saténovou mašľou. Pri posúvaní sa mašľa rozviaže,
// veko sa nadvihne, hodvábny papier sa rozloží a z krabice vystúpi pozvánka.
import { model, rsvpFields, photo, runtime, esc, br, para, pad, splitTitle, cap, plural, rng, MON } from './common.js';

const TILT_X = -22, TILT_Y = -30;

// mašľa (pohľad spredu)
const BOW = `<svg viewBox="0 0 200 130" aria-hidden="true">
<defs>
<linearGradient id="bk-sat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e9d2"/><stop offset=".45" stop-color="#e2cba4"/><stop offset="1" stop-color="#c3a57a"/></linearGradient>
<linearGradient id="bk-sat2" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e9d2"/><stop offset=".5" stop-color="#dcc29a"/><stop offset="1" stop-color="#b99a6e"/></linearGradient>
</defs>
<g class="bw-tl"><path d="M96 70 C84 92 70 112 52 128 L64 128 L70 118 L78 126 C88 108 96 90 100 72Z" fill="url(#bk-sat2)"/></g>
<g class="bw-tr"><path d="M104 70 C116 92 130 112 148 128 L136 128 L130 118 L122 126 C112 108 104 90 100 72Z" fill="url(#bk-sat)"/></g>
<g class="bw-l"><path d="M98 62 C78 30 30 14 18 34 C8 52 30 78 98 70Z" fill="url(#bk-sat)"/><path d="M96 64 C72 44 42 36 30 44" fill="none" stroke="#b99a6e" stroke-width="1.2" opacity=".6"/><path d="M98 66 C70 66 40 60 28 52" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/></g>
<g class="bw-r"><path d="M102 62 C122 30 170 14 182 34 C192 52 170 78 102 70Z" fill="url(#bk-sat2)"/><path d="M104 64 C128 44 158 36 170 44" fill="none" stroke="#b99a6e" stroke-width="1.2" opacity=".6"/><path d="M102 66 C130 66 160 60 172 52" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/></g>
<g class="bw-k"><ellipse cx="100" cy="66" rx="12" ry="10" fill="url(#bk-sat2)"/><path d="M92 62 Q100 58 108 62" fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"/></g>
</svg>`;

// vetvička ako dekorácia
const sprig = (seed, w = 120, h = 60, col = '#9fae9a') => {
  const r = rng(seed);
  let s = `<path d="M6 ${h - 6} Q${w / 2} ${h * 0.15} ${w - 6} ${h - 10}" fill="none" stroke="${col}" stroke-width="1.2"/>`;
  for (let i = 1; i < 9; i++) {
    const t = i / 9, x = 6 + (w - 12) * t, y = h - 6 - Math.sin(Math.PI * t) * h * 0.62, a = (i % 2 ? -50 : -130) + r() * 20;
    s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="7" ry="2.6" fill="${col}" opacity=".8" transform="rotate(${a.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)}) translate(5 0)"/>`;
  }
  return `<svg class="bk-sprig" viewBox="0 0 ${w} ${h}" aria-hidden="true">${s}</svg>`;
};
const h2 = (t, script) => { const [a, b] = splitTitle(t); return `<h2 class="bk-h2">${script || a ? `<span class="scr">${esc(script || a)}</span>` : ''}${esc(script ? t : b)}</h2>`; };

export function renderBalicek(root, d, opts = {}) {
  const M = model(d);
  const R = runtime(root, opts);
  root.classList.add('t-balicek', 'js');
  const ini = `${esc((M.a[0] || '').toUpperCase())}&amp;${esc((M.b[0] || '').toUpperCase())}`;
  const card = (c) => `<div class="bk-card rv">${c.title ? `<h3>${esc(c.title)}</h3>` : ''}${c.subtitle ? `<p class="k">${esc(c.subtitle)}</p>` : ''}${c.text ? `<p>${para(c.text)}</p>` : ''}</div>`;

  root.innerHTML = `
<button class="mbtn" id="mbtn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i></button>
<nav class="menu" id="menu" aria-label="Sekcie">${M.navHtml}</nav>

<div class="bk-intro" id="intro">
<div class="bk-scene" id="scene">
<div class="bk-world" id="world">
<div class="bk-body" id="body"></div>
<div class="bk-lid" id="lid"></div>
<div class="bk-inv" id="inv">
<span class="tag-hole"></span>
<div class="i1">Budeme sa brať</div>
<div class="i2">${esc(M.a)} <i>&amp;</i> ${esc(M.b)}</div>
${M.dp ? `<div class="i3">${pad(M.dp.d)} · ${pad(M.dp.m)} · ${M.dp.y}</div>` : ''}
${M.place ? `<div class="i4">${esc(M.place)}</div>` : ''}
</div>
</div>
<div class="bk-shadow" id="bshadow"></div>
<div class="bk-bow" id="bow">${BOW}</div>
<button class="bk-tagbtn" id="opener" type="button" aria-label="Otvoriť balíček"><span class="tagp"><b>${ini}</b><small>pre vás</small></span></button>
<div class="bk-conf" id="conf" aria-hidden="true"></div>
<div class="bk-cue" id="cue" aria-hidden="true">Posuňte a rozbaľte<i></i></div>
</div>
</div>

<main class="bk-main">
<section class="bk-sec c" id="pozvanka"><div class="col">
${sprig(3)}
<p class="bk-kick rv">${esc(M.inviteLines[0] || 'S láskou Vás pozývame')}</p>
<h2 class="bk-h2 rv"><span class="scr">na našu</span>svadbu</h2>
${M.dp ? `<div class="bk-date rv"><span>${cap(M.dayName)}</span><b>${M.dp.d}</b><span>${cap(MON[M.dp.m - 1])}</span></div><p class="bk-kick rv">${M.dp.y}${M.time ? ` · o ${esc(M.time)}` : ''}</p>` : ''}
${M.place ? `<p class="bk-place rv">${M.placeLabel ? `<small>${esc(M.placeLabel)}</small>` : ''}${esc(M.place)}</p>` : ''}
</div></section>

${M.showStory ? `<section class="bk-sec alt" id="pribeh"><div class="col">
${h2(M.st.title)}
${M.st.text ? `<p class="lead c rv">${para(M.st.text)}</p>` : ''}
${M.stItems.length ? `<ol class="bk-story">${M.stItems.map((s) => `<li class="rv"><b>${esc(s.year)}</b><p>${br(s.text)}</p></li>`).join('')}</ol>` : ''}
</div></section>` : ''}

${M.wed ? `<section class="bk-sec c"><div class="col">
<h2 class="bk-h2 rv"><span class="scr">do svadby</span>zostáva</h2>
<div class="bk-cd rv" id="cd"></div>
</div></section>` : ''}

<section class="bk-sec alt" id="rsvp"><div class="col">
<h2 class="bk-h2 c rv"><span class="scr">prídete?</span>potvrdenie účasti</h2>
<p class="lead c rv">${M.deadlineText}</p>
<div class="bk-form rv">
<span class="rib" aria-hidden="true"></span>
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

${M.showSchedule ? `<section class="bk-sec" id="program"><div class="col">
${h2(M.sc.title, 'priebeh dňa')}
<ol class="bk-tl" id="tl"><span class="line"><span class="fill" id="fill"></span></span>${M.items.map((s) => `<li class="ev"><span class="knot"></span><b>${esc(s.time)}</b><span>${esc(s.title)}</span></li>`).join('')}</ol>
${M.sc.note ? `<p class="lead c rv">${br(M.sc.note)}</p>` : ''}
</div></section>` : ''}

${M.sections.map((s, n) => `<section class="bk-sec c${n % 2 ? '' : ' alt'}" id="s-${s.i}"><div class="col">
${n % 2 ? '' : sprig(7 + n)}
${h2(s.title)}
${s.text ? `<p class="lead rv">${para(s.text)}</p>` : ''}
${s.cards.length ? `<div class="bk-cards">${s.cards.map(card).join('')}</div>` : ''}
</div></section>`).join('')}

${M.showGallery ? `<section class="bk-sec c" id="fotky"><div class="col">
${h2(M.ga.title)}
${M.ga.text ? `<p class="lead rv">${para(M.ga.text)}</p>` : ''}
<div class="gal" id="gal" tabindex="0" aria-label="Galéria, posúvajte do strán">${M.photos.map((p, i) => `<div class="ga">${photo(p, i, { top: ['#eef0ea', '#f5e6e1', '#f3ede2'], bottom: ['#9fae9a', '#d8b4aa', '#cbb085'], figure: '#4e5a4a', vb: '300 400', id: 'bkg' })}${p.caption ? `<span>${esc(p.caption)}</span>` : ''}</div>`).join('')}</div>
<div class="gnav"><button type="button" id="gp" aria-label="Predchádzajúca fotka">&#8592;</button><button type="button" id="gn" aria-label="Ďalšia fotka">&#8594;</button></div>
</div></section>` : ''}

<footer class="bk-sec bk-foot c" id="kontakt"><div class="col">
<div class="bk-bowsm" aria-hidden="true">${BOW}</div>
<h2 class="bk-h2 rv"><span class="scr">${esc(M.co.title || 'Tešíme sa na Vás')}</span></h2>
${M.co.text ? `<p class="rv">${para(M.co.text)}</p>` : ''}
${M.co.footnote ? `<p class="rv">${br(M.co.footnote)}</p>` : ''}
<small>Pozvánka od <a href="/" style="color:inherit">ÁNO, prídem</a></small>
</div></footer>
</main>`;

  const { $, reduce } = R;
  const preview = !!opts.preview;
  const intro = $('intro'), world = $('world'), body = $('body'), lid = $('lid'), inv = $('inv'), bow = $('bow'), opener = $('opener'), cue = $('cue'), conf = $('conf'), bsh = $('bshadow'), mbtn = $('mbtn');

  // --- 3D krabica: steny sa skladajú v JS podľa veľkosti obrazovky ---
  let W = 0, H = 0, D = 0, L = 0;
  const face = (cls, w, h, tf) => `<div class="f ${cls}" style="width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px;transform:${tf}"></div>`;
  let tissue = [];
  function build() {
    W = Math.min(innerWidth * 0.56, 290);
    D = W * 0.92; H = W * 0.56; L = H * 0.3;
    const hw = W / 2, hd = D / 2, hh = H / 2;
    body.innerHTML =
      face('floor', W, D, `translateY(${hh - 1}px) rotateX(90deg)`) +
      face('back in', W, H, `translateZ(${-hd}px)`) +
      face('left side', D, H, `translateX(${-hw}px) rotateY(-90deg)`) +
      face('right side', D, H, `translateX(${hw}px) rotateY(90deg)`) +
      `<div class="tis t1" style="width:${W * 0.8}px;height:${H * 0.85}px;margin:${-H * 0.42}px 0 0 ${-W * 0.4}px;transform-origin:50% 100%"></div><div class="tis t2" style="width:${W * 0.8}px;height:${H * 0.8}px;margin:${-H * 0.38}px 0 0 ${-W * 0.4}px"></div>` +
      face('front', W, H, `translateZ(${hd}px)`);
    const lw = W + 8, ld = D + 8, ly = -hh - L * 0.32;
    lid.innerHTML =
      face('ltop', lw + 2, ld + 2, `translateY(${ly - L / 2 + 0.5}px) rotateX(90deg)`) +
      face('lside lback', lw, L, `translateY(${ly}px) translateZ(${-ld / 2}px) rotateY(180deg)`) +
      face('lside lleft', ld, L, `translateY(${ly}px) translateX(${-lw / 2}px) rotateY(-90deg)`) +
      face('lside lright', ld, L, `translateY(${ly}px) translateX(${lw / 2}px) rotateY(90deg)`) +
      face('lside lfront', lw, L, `translateY(${ly}px) translateZ(${ld / 2}px)`);
    inv.style.width = W * 0.84 + 'px';
    inv.style.height = H * 0.86 + 'px';
    inv.style.margin = `${-H * 0.43}px 0 0 ${-W * 0.42}px`;
    world.style.setProperty('--bw', W + 'px');
    tissue = R.qa('.tis');
    // mašľa presne na stred veka
    bow.style.transform = 'none';
    requestAnimationFrame(() => {
      const t = lid.querySelector('.ltop'), sc = $('scene');
      if (!t) return;
      const a = t.getBoundingClientRect(), s0 = sc.getBoundingClientRect(), bw = bow.offsetWidth, bh = bow.offsetHeight;
      bow.style.left = a.left + a.width / 2 - s0.left - bw / 2 + 'px';
      bow.style.top = a.top + a.height / 2 - s0.top - bh * 0.66 + 'px';
    });
  }
  build();
  R.on(window, 'resize', () => { build(); frame(); });

  // konfety
  const bits = [];
  { const r = rng(17), cols = ['#e2cba4', '#f3dcd6', '#9fae9a', '#fffaf0', '#d8b4aa'];
    for (let i = 0; i < 34; i++) { const e = document.createElement('i'); e.style.background = cols[i % cols.length]; e.style.width = (4 + r() * 6).toFixed(0) + 'px'; e.style.height = (3 + r() * 9).toFixed(0) + 'px'; if (i % 3 === 0) e.style.borderRadius = '50%'; conf.appendChild(e); bits.push({ e, a: -Math.PI / 2 + (r() - 0.5) * 2.4, v: 0.5 + r() * 0.9, rot: (r() - 0.5) * 900, d: r() * 0.08 }); } }

  const cl = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
  const soft = (t) => 1 - (1 - t) ** 3;
  const bowParts = ['l', 'r', 'k', 'tl', 'tr'].map((k) => bow.querySelector('.bw-' + k));

  function box(p) {
    // 1) mašľa sa rozviaže
    const u = soft(cl(p, 0.02, 0.2));
    const [bl, br2, bk, tl, tr] = bowParts;
    bl.style.transform = `translate(${-u * 60}px, ${u * 20}px) rotate(${-u * 40}deg) scale(${1 - u * 0.5})`;
    br2.style.transform = `translate(${u * 60}px, ${u * 20}px) rotate(${u * 40}deg) scale(${1 - u * 0.5})`;
    bk.style.transform = `scale(${1 - u})`;
    tl.style.transform = `translate(${-u * 40}px, ${u * 70}px) rotate(${-u * 30}deg)`;
    tr.style.transform = `translate(${u * 40}px, ${u * 70}px) rotate(${u * 30}deg)`;
    bow.style.opacity = 1 - cl(p, 0.12, 0.22);
    world.style.setProperty('--rib', 1 - cl(p, 0.08, 0.2));
    opener.style.opacity = 1 - cl(p, 0, 0.06);
    opener.style.pointerEvents = p > 0.04 ? 'none' : '';
    // 2) veko sa nadvihne a odletí
    const lu = ease(cl(p, 0.16, 0.4));
    lid.style.transform = `translateY(${-lu * H * 2.2}px) translateZ(${-lu * D * 0.6}px) rotateX(${lu * 28}deg) rotateZ(${-lu * 10}deg)`;
    const lo = 1 - cl(p, 0.3, 0.42);
    lid.style.visibility = lo <= 0 ? 'hidden' : '';
    lid.querySelectorAll('.f').forEach((f) => (f.style.opacity = lo));
    // 3) hodvábny papier sa rozloží
    const tp = ease(cl(p, 0.3, 0.52));
    if (tissue[0]) {
      tissue[0].style.transform = `translateY(${-tp * H * 0.42}px) rotateZ(${-tp * 12}deg) translateX(${-tp * W * 0.04}px)`;
      tissue[1].style.transform = `translateY(${-tp * H * 0.36}px) rotateZ(${tp * 11}deg) translateX(${tp * W * 0.04}px)`;
    }
    // 4) pozvánka vystúpi, krabica odíde, pozvánka sa otočí k nám a priblíži
    const rise = ease(cl(p, 0.42, 0.64));
    const go = ease(cl(p, 0.64, 0.86));
    const z = ease(cl(p, 0.62, 0.95));
    body.style.translate = `0 ${go * innerHeight * 0.9}px`;
    const bo = 1 - cl(p, 0.74, 0.88);
    body.style.visibility = bo <= 0 ? 'hidden' : '';
    body.querySelectorAll('.f,.tis').forEach((f) => (f.style.opacity = bo));
    bsh.style.opacity = (1 - go) * 0.9;
    const target = Math.min((innerWidth * 0.9) / inv.offsetWidth, (innerHeight * 0.62) / inv.offsetHeight, 2.1);
    inv.style.transform = `translateY(${-rise * H * 1.25 * (1 - z) - z * H * 0.15}px) rotateY(${-TILT_Y * z}deg) rotateX(${-TILT_X * z}deg) scale(${1 + (target - 1) * z})`;
    // konfety
    const cb = cl(p, 0.44, 0.9);
    bits.forEach((b) => {
      const t = cl(cb, b.d, 1);
      const dist = t * innerHeight * 0.55 * b.v;
      const x = Math.cos(b.a) * dist, y = Math.sin(b.a) * dist + t * t * innerHeight * 0.5;
      b.e.style.opacity = t > 0 && t < 1 ? Math.sin(t * Math.PI) : 0;
      b.e.style.transform = `translate(${x}px, ${y}px) rotate(${b.rot * t}deg)`;
    });
    cue.style.opacity = 1 - cl(p, 0, 0.05);
    mbtn.classList.toggle('show', p > 0.95);
  }
  R.on(opener, 'click', () => scrollTo({ top: intro.offsetTop + intro.offsetHeight - innerHeight, behavior: reduce ? 'auto' : 'smooth' }));
  R.on(bow, 'click', () => opener.click());

  R.countdown(M, (Dd, Hh, Mi) => {
    $('cd').innerHTML = [[Dd, 'deň', 'dni', 'dní'], [Hh, 'hodina', 'hodiny', 'hodín'], [Mi, 'minúta', 'minúty', 'minút']]
      .map(([v, a, b, c]) => `<div class="tag"><span class="tag-hole"></span><b>${v}</b><span>${plural(v, a, b, c)}</span></div>`).join('');
  }, () => { $('cd').innerHTML = '<div class="tag"><b>Už sme svoji</b></div>'; });

  R.reveal('.rv');
  const tl = $('tl'), fill = $('fill');
  const evs = R.qa('.ev');
  function frame() {
    const vh = innerHeight;
    if (reduce) box(1); else { const r = intro.getBoundingClientRect(); box(cl(-r.top, 0, intro.offsetHeight - vh)); }
    if (tl) { const bx = tl.getBoundingClientRect(); fill.style.height = (preview ? 1 : cl(vh * 0.62 - bx.top, 0, bx.height)) * 100 + '%'; }
    evs.forEach((e) => e.classList.toggle('on', preview || reduce || e.getBoundingClientRect().top + e.offsetHeight / 2 < vh * 0.62));
  }
  R.onScroll(frame);

  R.menu({ delay: 0.1 });
  R.gallery(0.7);
  R.rsvp(M, (yes, first, r) => `<div class="scr">${yes ? 'ďakujeme' : 'škoda'}</div><h3>${first}</h3><p class="lead">${R.thanksText(M, yes, r)}</p>`);

  return R.cleanup(() => root.classList.remove('t-balicek', 'js'));
}
