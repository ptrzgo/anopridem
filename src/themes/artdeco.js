// Motív Art deco: ružové zlato, vejáre v rohoch, oblúky a lesklé písmo.
import { model, rsvpFields, photo, runtime, esc, br, para, pad, cap, plural, MON_S, DAY_S, MON } from './common.js';

const PAT = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 70 110'><g fill='none' stroke='#a08681' stroke-width='1'><path d='M3 110 V40 A32 32 0 0 1 67 40 V110'/><path d='M35 110 V22'/>${Array.from({ length: 9 }, (_, i) => { const y = 34 + i * 9; return `<path d='M35 ${y} Q${22 - i * 0.6} ${y + 4} ${12 - i * 0.3} ${y + 16}'/><path d='M35 ${y} Q${48 + i * 0.6} ${y + 4} ${58 + i * 0.3} ${y + 16}'/>`; }).join('')}</g></svg>`;
const FAN = `<svg viewBox="0 0 110 110" aria-hidden="true">${Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI / 2; return `<line x1="0" y1="0" x2="${(Math.cos(a) * 100).toFixed(1)}" y2="${(Math.sin(a) * 100).toFixed(1)}"/>`; }).join('')}<path d="M100 0 A100 100 0 0 1 0 100"/><path d="M84 0 A84 84 0 0 1 0 84"/><path d="M30 0 A30 30 0 0 1 0 30"/></svg>`;
const fan = (pos, style = '') => `<div class="fan ${pos} rvf"${style ? ` style="${style}"` : ''}>${FAN}</div>`;
const DIAM = '<div class="diam" aria-hidden="true"><svg viewBox="0 0 56 14"><path d="M0 7H16M40 7H56" stroke="#c97a6f"/><path d="M22 7l6-6 6 6-6 6z" fill="none" stroke="#c97a6f"/></svg></div>';
const H2 = (small, title, cls = '') => `<h2 class="foil ${cls}">${small ? `<small>${esc(small)}</small>` : ''}${esc(title)}</h2>`;

export function renderArtdeco(root, d, opts = {}) {
  const M = model(d);
  const R = runtime(root, opts);
  root.classList.add('t-artdeco', 'js');
  root.style.setProperty('--pat', `url("data:image/svg+xml,${encodeURIComponent(PAT)}")`);
  const card = (c) => `<div class="ic rv">${c.title ? `<h3 class="foil">${esc(c.title)}</h3>` : ''}${c.subtitle ? `<p class="k">${esc(c.subtitle)}</p>` : ''}${c.text ? `<p>${para(c.text)}</p>` : ''}</div>`;
  const shortDate = M.dp ? `${M.dp.d}. ${MON[M.dp.m - 1].slice(0, 4)}.` : '';

  root.innerHTML = `
<button class="mbtn" id="mbtn" aria-label="Menu" aria-expanded="false" aria-controls="menu"><i></i></button>
<nav class="menu" id="menu" aria-label="Sekcie">${M.navHtml}</nav>
<header class="band hero">
${fan('tl')}${fan('tr')}
<div class="htop">
<div class="caps">Zapíšte si náš dátum</div>
<h1 class="foil">${esc(M.a)}<span>a</span>${esc(M.b)}</h1>
<p class="meta caps">${[M.dayName && cap(M.dayName) + (M.time ? ` o ${esc(M.time)}` : ''), esc(M.place)].filter(Boolean).join(' · ')}</p>
<div class="diam" aria-hidden="true"><svg viewBox="0 0 56 14"><path d="M0 7H16M40 7H56" stroke="#c97a6f"/><path d="M22 7l6-6 6 6-6 6z M28 7l-3-3M28 7l3 3" fill="none" stroke="#c97a6f"/></svg></div>
</div>
<div class="wall" id="wall">
<div class="pat"></div>
<div class="ring">${d.heroPhoto ? `<img src="${esc(d.heroPhoto)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block">` : `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="ad-rgph" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7dcd4"/><stop offset="1" stop-color="#d79a8f"/></linearGradient></defs><rect width="200" height="200" fill="url(#ad-rgph)"/><circle cx="140" cy="60" r="26" fill="#fff" opacity=".5"/><path d="M48 200 V140 q0-26 18-34 q-8-18 4-30 q18-12 28 4 q8 14-3 26 q22 8 22 34 V200Z M100 200 V146 q2-28 22-36 q-6-20 6-30 q16-10 26 4 q6 14-3 26 q20 10 20 36 V200Z" fill="#6b4448" opacity=".75"/></svg>`}</div>
${M.dp ? `<div class="date caps"><span>${M.dp.d}. ${['január', 'február', 'marec', 'apríl', 'máj', 'jún', 'júl', 'august', 'september', 'október', 'november', 'december'][M.dp.m - 1]} ${M.dp.y}</span></div>` : ''}
</div>
</header>

<section class="band" id="pozvanka"><div class="col"><div class="card rv">
${fan('tl')}${fan('br')}
<div class="caps" style="color:var(--soft)">${esc(M.inviteLines[0] || 'S radosťou Vás pozývame')}</div>
<h2 class="foil" style="margin-top:12px">${esc(M.inviteLines.slice(1).join(' ') || 'na našu svadbu')}</h2>
${M.dp ? `<div class="dt"><b class="foil">${pad(M.dp.d)}</b><b class="mid">${MON_S[M.dp.m - 1].toUpperCase()}</b><b class="foil">${String(M.dp.y).slice(-2)}</b></div>
<div class="info"><div><b>${DAY_S[M.wed.getDay()]}</b>${shortDate}</div><div>${esc(M.place)}</div><div><b>${esc(M.time)}</b>${esc(M.placeLabel ? 'obrad' : 'obrad')}</div></div>` : ''}
${DIAM}
${M.placeLabel || M.place ? `<p class="caps" style="color:var(--soft)">${esc([M.placeLabel, M.place].filter(Boolean).join(': '))}</p>` : ''}
</div></div></section>

<div class="ribbon foilbg rv"><h2>${esc(M.a)} &amp; ${esc(M.b)}</h2>${M.dp ? `<p class="caps">${cap(M.dayName)} · ${esc(M.dateLong)}</p>` : ''}</div>

${M.showStory ? `<section class="band" id="pribeh"><div class="col">
${H2('Ako to začalo', M.st.title, 'c rv')}
${M.st.text ? `<p class="lead c rv d1">${para(M.st.text)}</p>` : ''}
${M.stItems.length ? `<div class="story">${M.stItems.map((s) => `<div class="mile rv"><div class="arch"><div><b>${esc(s.year)}</b></div></div><p>${br(s.text)}</p></div>`).join('')}</div>` : ''}
</div></section>` : ''}

${M.wed ? `<section class="band pat" style="padding:60px 0"><div class="col"><div class="card rv" style="padding:40px 20px 34px">
${H2('Do svadby zostáva', 'Odpočet', 'c')}
<div class="cd" id="cd"></div>
</div></div></section>` : ''}

<section class="band" id="rsvp"><div class="col">
${H2(M.deadline ? `Prosíme do ${M.deadline}` : 'Prosíme o odpoveď', 'Prídete?', 'c rv')}
<div class="form rv d1">
${fan('tr', 'width:70px;height:70px')}${fan('bl', 'width:70px;height:70px')}
<form id="f" novalidate>
<h3 class="foil">${esc(M.rv.question || 'Zúčastníte sa?')}</h3>
<p class="lead caps">${M.dp ? `${cap(M.dayName)} ${M.dateLong}` : ''}</p>
${rsvpFields(M, 'Alergie, odkaz, pesnička')}
<button class="send" type="submit">Odoslať odpoveď</button>
<div class="msg" id="msg" role="alert"></div>
</form>
<div class="thanks" id="ok" role="status"></div>
</div>
</div></section>

${M.showSchedule ? `<section class="band" id="program" style="background:#f1dfdb">
${fan('tl')}${fan('br')}
<div class="col">
${H2('Priebeh dňa', M.sc.title, 'c rv')}
<div class="tline" id="tl"><div class="line"><div class="fill" id="fill"></div></div>${M.items.map((s, i) => `<div class="ev ${i % 2 ? 'r' : 'l'}"><span class="gem"></span><div class="t"><b class="foil">${esc(s.time)}</b><span>${esc(s.title)}</span></div></div>`).join('')}</div>
${M.sc.note ? `<p class="note rv">${br(M.sc.note)}</p>` : ''}
</div></section>` : ''}

${M.sections.map((s, n) => {
  const pink = n % 2 === 1;
  return `<section class="band c" id="s-${s.i}"${pink ? ' style="background:#f1dfdb"' : ''}>
${pink ? fan('tr') + fan('bl') : ''}
<div class="col">
${H2('', s.title, 'rv')}
${s.text ? `<p class="lead rv d1">${para(s.text)}</p>` : ''}
${s.cards.length ? `<div class="cards">${s.cards.map(card).join('')}</div>` : ''}
</div></section>`;
}).join('')}

${M.showGallery ? `<section class="band c" id="fotky"><div class="col">
${H2('', M.ga.title, 'rv')}
${M.ga.text ? `<p class="lead rv d1">${para(M.ga.text)}</p>` : ''}
<div class="gal" id="gal" tabindex="0" aria-label="Galéria, posúvajte do strán">${M.photos.map((p, i) => `<div class="gwrap"><div class="ga"><div class="in2">${photo(p, i, { top: ['#efd3cc', '#f6dcd5'], bottom: ['#b9786f', '#c98c82'], figure: '#5a3a3e', id: 'adg' })}</div></div>${p.caption ? `<span>${esc(p.caption)}</span>` : ''}</div>`).join('')}</div>
<div class="gnav"><button type="button" id="gp" aria-label="Predchádzajúca fotka"><span>&#8592;</span></button><button type="button" id="gn" aria-label="Ďalšia fotka"><span>&#8594;</span></button></div>
</div></section>` : ''}

<footer class="band foot c" id="kontakt">
<div class="col end">
${H2(M.co.title, `${M.a} & ${M.b}`, 'rv')}
<div class="rv">${DIAM}</div>
${M.co.text ? `<p class="rv d1" style="color:var(--soft)">${para(M.co.text)}</p>` : ''}
${M.co.footnote ? `<p class="rv d1" style="color:var(--soft);margin-top:12px">${br(M.co.footnote)}</p>` : ''}
<p class="caps rv d2" style="margin-top:22px;color:var(--soft);font-size:11px">Pozvánka od <a href="/" style="color:inherit">ÁNO, prídem</a></p>
</div>
<div class="wall2 pat" aria-hidden="true"></div>
</footer>`;

  const { $, reduce } = R;
  const tl = $('tl'), fill = $('fill');
  const evs = R.qa('.ev');

  R.countdown(M, (D, H, Mi) => {
    $('cd').innerHTML = `<div><b class="foil">${D}</b><span>${plural(D, 'deň', 'dni', 'dní')}</span></div><div><b class="foil">${H}</b><span>${plural(H, 'hodina', 'hodiny', 'hodín')}</span></div><div><b class="foil">${Mi}</b><span>${plural(Mi, 'minúta', 'minúty', 'minút')}</span></div>`;
  }, () => { $('cd').innerHTML = '<div style="grid-column:1/-1"><b class="foil">Už sme svoji</b></div>'; });

  const wall = $('wall');
  R.later(() => { wall.classList.add('in'); R.qa('.hero .fan').forEach((f) => f.classList.add('in')); }, 150);
  if (opts.preview || reduce) wall.classList.add('in');
  R.reveal('.rv,.rvf');

  const pat = R.q('.wall .pat');
  R.onScroll(() => {
    const y = scrollY, vh = innerHeight;
    if (!reduce && y < vh * 1.2) pat.style.backgroundPosition = `center calc(100% + ${y * 0.25}px)`;
    if (tl) { const bx = tl.getBoundingClientRect(); fill.style.height = (opts.preview ? 1 : Math.min(1, Math.max(0, (vh * 0.62 - bx.top) / bx.height))) * 100 + '%'; }
    evs.forEach((e) => e.classList.toggle('on', opts.preview || reduce || e.getBoundingClientRect().top + e.offsetHeight / 2 < vh * 0.62));
  });

  R.menu({ delay: 0.15 });
  R.gallery(0.64);
  R.rsvp(M, (yes, first, r) => `<h3 class="foil">${yes ? 'Ďakujeme' : 'Škoda'}, ${first}</h3><p class="lead">${R.thanksText(M, yes, r)}</p>`);

  return R.cleanup(() => { root.classList.remove('t-artdeco', 'js'); root.style.removeProperty('--pat'); });
}
