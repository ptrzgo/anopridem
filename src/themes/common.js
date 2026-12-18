// Spoločné pomôcky pre motívy prenesené zo šablón (Riviéra, Boho, Smaragd, Art deco, Obálka).
// Každý motív si skladá vlastné HTML, toto rieši dáta, RSVP, odpočet, menu, galériu a upratovanie.
import { esc, plural } from '../util.js';

export { esc, plural };

export const MON = ['januára', 'februára', 'marca', 'apríla', 'mája', 'júna', 'júla', 'augusta', 'septembra', 'októbra', 'novembra', 'decembra'];
export const MON_N = ['január', 'február', 'marec', 'apríl', 'máj', 'jún', 'júl', 'august', 'september', 'október', 'november', 'december'];
export const MON_S = ['Jan', 'Feb', 'Mar', 'Apr', 'Máj', 'Jún', 'Júl', 'Aug', 'Sept', 'Okt', 'Nov', 'Dec'];
export const DAY = ['nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'];
export const DAY_S = ['NED', 'PON', 'UTO', 'STR', 'ŠTV', 'PIA', 'SOB'];

export const br = (s) => esc(s).replace(/\n/g, '<br>');
export const para = (s) => {
  const t = String(s ?? '').trim();
  return t ? t.split(/\n\s*\n/).map((p) => br(p.trim())).join('<br><br>') : '';
};
export const pad = (n) => String(n).padStart(2, '0');
export const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : '');
export const rng = (seed) => {
  let s = seed * 9301 + 49297;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

// Rozdelí nadpis na "malú" prvú časť a hlavnú časť, napr. "Cesta a ubytovanie" -> ["Cesta a", "ubytovanie"]
export function splitTitle(t) {
  const w = String(t || '').trim().split(/\s+/).filter(Boolean);
  if (w.length < 2) return ['', w.join(' ')];
  return [w.slice(0, -1).join(' '), w[w.length - 1]];
}

// Pripraví všetky údaje, ktoré šablóny potrebujú
export function model(d) {
  const a = d.names?.a || '';
  const b = d.names?.b || '';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.date || '');
  const dp = m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
  const [hh, mm] = (d.time || '12:00').split(':').map(Number);
  const wed = dp ? new Date(dp.y, dp.m - 1, dp.d, hh || 0, mm || 0) : null;
  const fmt = (s) => {
    const x = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    return x ? `${+x[3]}. ${MON[+x[2] - 1]} ${x[1]}` : '';
  };
  const st = d.story || {};
  const sc = d.schedule || {};
  const rv = d.rsvp || {};
  const ga = d.gallery || {};
  const co = d.contact || {};
  const items = (sc.items || [])
    .filter((e) => e.time || e.title)
    .slice()
    .sort((x, y) => (x.time || '').localeCompare(y.time || ''));
  const sections = (d.sections || []).map((s, i) => ({ ...s, i, cards: (s.cards || []).filter((c) => c.title || c.subtitle || c.text) })).filter((s) => !s.hidden);
  const photos = (ga.photos || []).filter((p) => p.src || p.caption);
  const M = {
    a, b, dp, wed, time: d.time || '', hh: hh || 0, mm: mm || 0,
    invite: String(d.invite || ''),
    inviteLines: String(d.invite || '').split('\n').map((l) => l.trim()).filter(Boolean),
    place: d.place || '', placeLabel: d.placeLabel || '',
    dateLong: dp ? `${dp.d}. ${MON[dp.m - 1]} ${dp.y}` : '',
    dayName: wed ? DAY[wed.getDay()] : '',
    st, stItems: (st.items || []).filter((x) => x.year || x.text), showStory: !st.hidden,
    sc, items, showSchedule: !sc.hidden && items.length > 0,
    rv, deadline: fmt(rv.deadline), rsvpOpen: !rv.deadline || new Date(rv.deadline + 'T23:59:59') >= new Date(),
    menus: (rv.menus || []).map((x) => x.name).filter(Boolean),
    maxG: Math.max(1, Math.min(20, +rv.maxGuests || 1)),
    askCount: !rv.hideCount,
    sections, ga, photos, showGallery: !ga.hidden && photos.length > 0,
    co,
  };
  M.nav = [['pozvanka', 'Pozvánka']];
  if (M.showStory) M.nav.push(['pribeh', st.title || 'Náš príbeh']);
  M.nav.push(['rsvp', 'Potvrdenie účasti']);
  if (M.showSchedule) M.nav.push(['program', sc.title || 'Harmonogram']);
  sections.forEach((s) => M.nav.push([`s-${s.i}`, s.title || 'Sekcia']));
  if (M.showGallery) M.nav.push(['fotky', ga.title || 'Fotky']);
  M.nav.push(['kontakt', co.title || 'Kontakt']);
  M.navHtml = M.nav.map((n) => `<a href="#${n[0]}">${esc(n[1])}</a>`).join('');
  M.deadlineText = M.deadline ? `Prosíme o potvrdenie účasti do ${M.deadline}.` : 'Prosíme o potvrdenie účasti.';
  return M;
}

// Polia RSVP formulára (rovnaké vo všetkých šablónach)
// krátka informácia o osobných údajoch pod formulárom
export function gdprNote(a, b) {
  const who = a && b ? `${esc(a)} a ${esc(b)}` : esc(a || b || 'snúbenci');
  return `<p class="rsvp-gdpr">Vašu odpoveď uvidia iba ${who}. Viac v <a href="/ochrana-udajov" target="_blank" rel="noopener">zásadách ochrany osobných údajov</a>.</p>`;
}

export function rsvpFields(M, noteLabel = 'Alergie, odkaz alebo pesnička') {
  const opts = Array.from({ length: M.maxG }, (_, i) => `<option value="${i + 1}">${i + 1} ${plural(i + 1, 'osoba', 'osoby', 'osôb')}</option>`).join('');
  return `<label class="fld"><span>Vaše meno</span><input class="inp" id="nm" autocomplete="name" maxlength="120"></label>
<div class="choice" role="radiogroup" aria-label="Účasť">
<label><input type="radio" name="c" value="ano"><span>${esc(M.rv.yes || 'Áno, prídem')}</span></label>
<label><input type="radio" name="c" value="nie"><span>${esc(M.rv.no || 'Žiaľ, neprídem')}</span></label>
</div>
<div id="more">
<div class="${M.menus.length && M.askCount ? 'two' : ''}">
${M.askCount ? `<label class="fld"><span>Počet osôb</span><select class="inp" id="pc">${opts}</select></label>` : ''}
${M.menus.length ? `<label class="fld"><span>Menu</span><select class="inp" id="mn">${M.menus.map((m) => `<option>${esc(m)}</option>`).join('')}</select></label>` : ''}
</div>
<label class="fld"><span>${esc(noteLabel)}</span><textarea class="inp" id="tx" maxlength="1000"></textarea></label>
</div>
${gdprNote(M.a, M.b)}`;
}

// Fotka v galérii: skutočný obrázok, alebo vzorová ilustrácia v farbách motívu
export function photo(p, i, { top, bottom, figure = '#333', vb = '300 420', id = 'gg' }) {
  if (p.src) return `<img src="${esc(p.src)}" alt="${esc(p.caption || '')}" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`;
  const [w, h] = vb.split(' ').map(Number);
  const t = Array.isArray(top) ? top[i % top.length] : top;
  const bt = Array.isArray(bottom) ? bottom[i % bottom.length] : bottom;
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%"><defs><linearGradient id="${id}${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t}"/><stop offset="1" stop-color="${bt}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#${id}${i})"/><circle cx="${110 + (i % 6) * 16}" cy="150" r="50" fill="#fff" opacity=".3"/><path d="M95 ${h} V${h - 110} q0-34 24-44 q-10-24 6-38 q22-16 36 4 q10 18-4 34 q28 10 28 44 V${h}Z M175 ${h} V${h - 100} q2-36 28-46 q-8-26 8-38 q20-12 32 6 q8 18-4 32 q26 12 26 46 V${h}Z" fill="${figure}" opacity=".65"/></svg>`;
}

// Prostredie motívu: poslucháči, časovače a upratovanie
export function runtime(root, opts) {
  const ac = new AbortController();
  const sig = { signal: ac.signal };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timers = [];
  const observers = [];
  let alive = true;
  const $ = (id) => root.querySelector('#' + id);
  const R = {
    ac, sig, reduce, $, alive: () => alive,
    q: (s) => root.querySelector(s),
    qa: (s) => [...root.querySelectorAll(s)],
    on: (t, ev, fn, o = {}) => t && t.addEventListener(ev, fn, { ...o, signal: ac.signal }),
    every: (fn, ms) => { fn(); timers.push(setInterval(fn, ms)); },
    later: (fn, ms) => timers.push(setTimeout(fn, ms)),
    observe: (o) => { observers.push(o); return o; },
    // pomalé, plynulé posunutie (napr. po kliknutí na „otvoriť“); zastaví ho koliesko, dotyk alebo klávesa
    glide(top, ms = 5000) {
      if (reduce) { scrollTo({ top, behavior: 'instant' }); return; }
      const from = scrollY, dist = top - from, t0 = performance.now();
      if (Math.abs(dist) < 2) return;
      let stop = false;
      const halt = () => { stop = true; off.abort(); };
      const off = new AbortController();
      ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach((ev) => addEventListener(ev, halt, { passive: true, signal: off.signal }));
      ac.signal.addEventListener('abort', halt);
      const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2;
      const step = (now) => {
        if (stop || !alive) return;
        const t = Math.min(1, (now - t0) / ms);
        scrollTo({ top: from + dist * ease(t), behavior: 'instant' });
        if (t < 1) requestAnimationFrame(step); else off.abort();
      };
      // klik, ktorý animáciu spustil, ju nesmie hneď zastaviť
      setTimeout(() => requestAnimationFrame(step), 0);
    },
    loop: (fn) => { const step = () => { if (!alive) return; fn(); requestAnimationFrame(step); }; requestAnimationFrame(step); },
    // posúvanie: zavolá frame pri scrolle a zmene veľkosti
    onScroll(frame) {
      let tk = false;
      R.on(window, 'scroll', () => { if (!tk) { tk = true; requestAnimationFrame(() => { tk = false; if (alive) frame(); }); } }, { passive: true });
      R.on(window, 'resize', () => alive && frame());
      requestAnimationFrame(() => alive && frame());
    },
    reveal(sel = '.rv', { threshold = 0.15, margin = '0px 0px -6% 0px' } = {}) {
      const els = R.qa(sel);
      if (opts.preview || reduce || !('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
      const io = R.observe(new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold, rootMargin: margin }));
      els.forEach((e) => io.observe(e));
    },
    menu({ delay = 0.15, btn = 'mbtn' } = {}) {
      const mb = $(btn), menu = $('menu');
      if (!mb || !menu) return;
      const setM = (o) => { menu.classList.toggle('on', o); mb.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; };
      R.on(mb, 'click', () => setM(!menu.classList.contains('on')));
      menu.querySelectorAll('a').forEach((a, i) => { a.style.transitionDelay = delay + i * 0.05 + 's'; R.on(a, 'click', () => setM(false)); });
      R.on(window, 'keydown', (e) => { if (e.key === 'Escape') setM(false); });
    },
    gallery(factor = 0.64) {
      const gal = $('gal');
      if (!gal) return;
      const gs = (d) => gal.scrollBy({ left: d * gal.clientWidth * factor, behavior: reduce ? 'auto' : 'smooth' });
      R.on($('gp'), 'click', () => gs(-1));
      R.on($('gn'), 'click', () => gs(1));
      R.on(gal, 'keydown', (e) => { if (e.key === 'ArrowRight') gs(1); if (e.key === 'ArrowLeft') gs(-1); });
    },
    // odpočet: render(D, H, M) sa volá pravidelne; po svadbe done()
    countdown(M, render, done, ms = 20000) {
      if (!M.wed || !$('cd')) return;
      R.every(() => {
        let t = M.wed - Date.now();
        if (t <= 0) return done();
        const D = Math.floor(t / 864e5); t -= D * 864e5;
        const H = Math.floor(t / 36e5); t -= H * 36e5;
        render(D, H, Math.floor(t / 6e4));
      }, ms);
    },
    // RSVP: thanks(yes, first, r) vráti HTML poďakovania
    rsvp(M, thanks, { before } = {}) {
      const f = $('f');
      if (!f) return;
      const more = $('more'), msg = $('msg'), ok = $('ok');
      R.on(f, 'change', (e) => { if (e.target.name === 'c') more.style.display = e.target.value === 'nie' ? 'none' : ''; });
      R.on(f, 'submit', async (e) => {
        e.preventDefault();
        const n = $('nm').value.trim(), c = f.querySelector('input[name=c]:checked');
        if (!n) { msg.textContent = 'Prosíme, napíšte svoje meno.'; $('nm').focus(); return; }
        if (!c) { msg.textContent = 'Vyberte jednu z možností.'; return; }
        const yes = c.value === 'ano';
        const r = { name: n.slice(0, 120), attending: yes, guests: yes ? ($('pc') ? +$('pc').value : 1) : 0, menu: yes && $('mn') ? $('mn').value : '', note: yes ? $('tx').value.trim().slice(0, 1000) : '' };
        const btn = f.querySelector('[type=submit]');
        msg.textContent = '';
        btn.disabled = true;
        try {
          if (opts.onRsvp) await opts.onRsvp(r);
        } catch (err) {
          console.error(err);
          msg.textContent = 'Odpoveď sa nepodarilo odoslať. Skúste to, prosím, znova.';
          btn.disabled = false;
          return;
        }
        if (before) await before();
        if (!alive) return;
        const first = esc(n.split(' ')[0]);
        ok.innerHTML = thanks(yes, first, r) + (opts.preview ? '<p style="font-size:13px;opacity:.7;margin-top:10px">Náhľad: odpoveď sa neuložila.</p>' : '');
        f.style.display = 'none';
        ok.classList.add('on');
      });
    },
    // text poďakovania (bez nadpisu)
    thanksText(M, yes, r) {
      return yes
        ? `Počítame s Vami${r.guests > 1 ? ` (${r.guests} ${plural(r.guests, 'osoba', 'osoby', 'osôb')})` : ''}.${M.dp ? ` Tešíme sa na Vás ${M.dp.d}. ${MON[M.dp.m - 1]}.` : ''}`
        : 'Budete nám chýbať. Ďakujeme za odpoveď.';
    },
    cleanup(extra) {
      return () => {
        alive = false;
        ac.abort();
        timers.forEach((t) => { clearInterval(t); clearTimeout(t); });
        observers.forEach((o) => o.disconnect());
        document.body.style.overflow = '';
        if (extra) extra();
      };
    },
  };
  return R;
}
