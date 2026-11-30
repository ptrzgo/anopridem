// Poskladá svadobnú stránku z dát a spustí animácie.
window.SV = window.SV || {};
(function () {
  const MON = ['januára', 'februára', 'marca', 'apríla', 'mája', 'júna', 'júla', 'augusta', 'septembra', 'októbra', 'novembra', 'decembra'];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const br = s => esc(s).replace(/\n/g, '<br>');
  const para = s => { const t = String(s ?? '').trim(); return t ? t.split(/\n\s*\n/).map(p => `<p>${br(p.trim())}</p>`).join('') : ''; };
  const parts = d => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? { y: +m[1], m: +m[2], d: +m[3] } : null; };
  const fmt = d => { const p = parts(d); return p ? `${p.d}. ${MON[p.m - 1]} ${p.y}` : ''; };
  const pl = (n, a, b, c) => n === 1 ? a : (n > 1 && n < 5 ? b : c);
  SV.esc = esc; SV.fmtDate = fmt;

  const HERO = `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9d9d9"/><stop offset=".55" stop-color="#7a7a7a"/><stop offset="1" stop-color="#1c1c1c"/></linearGradient>
<filter id="hg"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2"/><feColorMatrix values="0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .35 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>
<rect width="400" height="800" fill="url(#hs)"/><g class="city" fill="#3a3a3a"></g><rect y="560" width="400" height="240" fill="#151515"/>
<g fill="#0a0a0a"><path d="M120 800 V470 q0-40 30-52 l14-6 q-10-26 6-44 q24-20 42 4 q10 20-2 40 l18 8 q24 14 24 56 V800Z"/><path d="M220 800 V500 q4-44 34-56 q-8-30 10-46 q22-14 38 6 q10 22-4 42 q30 12 32 60 V800Z"/></g>
<rect width="400" height="800" filter="url(#hg)"/></svg>`;

  function shot(p, i) {
    const cap = p.caption ? `<span>${esc(p.caption)}</span>` : '';
    if (p.src) return `<div class="shot img" style="background-image:url(&quot;${esc(p.src)}&quot;)">${cap}</div>`;
    let q = i * 97 + 5; const r = () => (q = q * 16807 % 2147483647) / 2147483647;
    const g1 = Math.round(60 + r() * 120), g2 = Math.round(10 + r() * 40);
    let sh = ''; for (let k = 0; k < 5; k++) sh += `<circle cx="${(r() * 300).toFixed(0)}" cy="${(r() * 400).toFixed(0)}" r="${(40 + r() * 120).toFixed(0)}" fill="#fff" opacity="${(.04 + r() * .08).toFixed(2)}"/>`;
    return `<div class="shot"><svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="gg${i}" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="rgb(${g1},${g1},${g1})"/><stop offset="1" stop-color="rgb(${g2},${g2},${g2})"/></linearGradient></defs><rect width="300" height="400" fill="url(#gg${i})"/>${sh}<path d="M110 400 V290 q0-30 22-38 q-8-22 6-34 q20-14 32 4 q8 16-4 30 q26 10 26 40 V400Z" fill="#0a0a0a" opacity=".85"/></svg>${cap}</div>`;
  }

  let ctl = null, timer = null, io = null;

  SV.render = function (root, d, opts = {}) {
    if (ctl) ctl.abort(); clearInterval(timer); if (io) io.disconnect();
    ctl = new AbortController(); const sig = { signal: ctl.signal };
    document.documentElement.classList.add('js');
    document.documentElement.classList.toggle('color', d.bw === false);
    document.body.style.overflow = '';
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dp = parts(d.date);
    const nav = []; const blocks = []; let g = false; const cls = () => { const c = g ? 'grey' : ''; g = !g; return c; };

    /* pribeh */
    const st = d.story || {}; const stItems = (st.items || []).filter(m => m.year || m.text);
    if (!st.hidden) nav.push(['pribeh', st.title || 'Náš príbeh']);
    const storyHtml = st.hidden ? '' : `<div class="story" id="pribeh"><h3 class="rv">${esc(st.title)}</h3>${st.text ? `<div class="rv d1 para">${para(st.text)}</div>` : ''}${stItems.length ? `<ul class="mom"><li class="mline" aria-hidden="true"><i></i></li>${stItems.map(m => `<li><b>${esc(m.year)}</b>${br(m.text)}</li>`).join('')}</ul>` : ''}</div>`;

    /* rsvp */
    const rv = d.rsvp || {}; const menus = (rv.menus || []).map(m => m.name).filter(Boolean);
    const maxG = Math.max(1, Math.min(20, +rv.maxGuests || 1));
    nav.push(['rsvp', 'Potvrdenie účasti']);

    /* harmonogram, vzdy tmavy, preto je prvy v striedani */
    const sc = d.schedule || {};
    const items = (sc.items || []).filter(e => e.time || e.title).slice().sort((a, b) => (a.time || '').localeCompare(b.time || ''));
    if (!sc.hidden && items.length) {
      nav.push(['program', sc.title || 'Harmonogram']);
      blocks.push(`<section class="band ${cls()}" id="program"><div class="col"><h2 class="sec-title rv">${esc(sc.title)}</h2><div class="tl"><div class="line"><div class="fill"></div></div>${items.map((e, i) => `<div class="ev ${i % 2 ? 'r' : 'l'}"><div class="dot"></div><div class="t"><b>${esc(e.time)}</b>${esc(e.title)}</div></div>`).join('')}</div>${sc.note ? `<p class="rv tlnote">${br(sc.note)}</p>` : ''}</div></section>`);
    }

    /* volne sekcie s kartami */
    (d.sections || []).forEach((s, i) => {
      if (s.hidden) return;
      nav.push([`s-${i}`, s.title || 'Sekcia']);
      const cards = (s.cards || []).filter(c => c.title || c.subtitle || c.text);
      blocks.push(`<section class="band txt ${cls()}" id="s-${i}"><div class="col"><h2 class="rv">${esc(s.title)}</h2>${s.text ? `<div class="rv d1 para">${para(s.text)}</div>` : ''}${cards.length ? `<div class="cards">${cards.map(c => `<div class="card rv">${c.title ? `<h3>${esc(c.title)}</h3>` : ''}${c.subtitle ? `<p class="k">${esc(c.subtitle)}</p>` : ''}${c.text ? `<div class="para">${para(c.text)}</div>` : ''}</div>`).join('')}</div>` : ''}</div></section>`);
    });

    /* galeria */
    const ga = d.gallery || {}; const photos = (ga.photos || []).filter(p => p.src || p.caption);
    if (!ga.hidden && photos.length) {
      nav.push(['fotky', ga.title || 'Fotky']);
      blocks.push(`<section class="band txt ${cls()}" id="fotky"><div class="col"><h2 class="rv">${esc(ga.title)}</h2>${ga.text ? `<div class="rv d1 para">${para(ga.text)}</div>` : ''}<div class="gal" tabindex="0" aria-label="Galéria, posúvajte do strán">${photos.map(shot).join('')}</div><div class="gnav"><button type="button" class="gp" aria-label="Predchádzajúca fotka">&#8592;</button><button type="button" class="gn" aria-label="Ďalšia fotka">&#8594;</button></div></div></section>`);
    }

    /* kontakt */
    const co = d.contact || {};
    nav.push(['kontakt', co.title || 'Kontakt']);
    blocks.push(`<section class="end ${cls()}" id="kontakt"><div class="col"><h2 class="rv">${esc(co.title)}</h2>${co.text ? `<div class="rv d1 ctext para">${para(co.text)}</div>` : ''}${co.footnote ? `<p class="rv d2 foot">${br(co.footnote)}</p>` : ''}</div></section>`);

    const heroStyle = d.heroPhoto ? ` style="background-image:url(&quot;${esc(d.heroPhoto)}&quot;)"` : '';
    root.innerHTML = `<div class="bar"></div>
<button class="mbtn" aria-label="Menu" aria-expanded="false"><i></i></button>
<nav class="menu" aria-label="Sekcie">${nav.map(n => `<a href="#${n[0]}">${esc(n[1])}</a>`).join('')}</nav>
<header class="hero"><div class="ph"${heroStyle}>${d.heroPhoto ? '' : HERO}</div>
<div class="names"><h1>${esc(d.names?.a)}<i>&amp;</i>${esc(d.names?.b)}</h1>${d.invite ? `<p>${br(d.invite)}</p>` : ''}</div>
<div class="hint" aria-hidden="true">Posuňte nižšie<span></span></div></header>
<section class="band date"><div class="col">
${dp ? `<h2 class="rv dt"><span class="word">${dp.d}</span><br><span class="word">${MON[dp.m - 1]}</span><br><span class="word">${dp.y}</span></h2>` : ''}
${d.place ? `<div class="place rv d1"><div class="lab">${esc(d.placeLabel)}</div><div class="serif">${esc(d.place)}</div></div>` : ''}
${storyHtml}</div></section>
<section class="band grey"><div class="col">
${dp ? `<div class="arch rv"><div class="lab">Odpočet</div><div class="cd"></div></div>` : ''}
<div class="rsvp" id="rsvp">
<p class="serif rv">${rv.deadline ? `Prosíme o potvrdenie<br>účasti do ${fmt(rv.deadline)}.` : 'Prosíme o potvrdenie účasti.'}</p>
<form class="rf" novalidate><h3 class="serif rv">${esc(rv.question)}</h3><div class="rv d1">
<input class="field" name="nm" autocomplete="name" placeholder="Vaše meno" aria-label="Vaše meno">
<div class="pills" role="radiogroup" aria-label="Účasť">
<label><input type="radio" name="c" value="ano"><span>${esc(rv.yes)}</span></label>
<label><input type="radio" name="c" value="nie"><span>${esc(rv.no)}</span></label></div>
<div class="more" style="margin-top:12px">
<div class="${menus.length ? 'two' : ''}"><select class="field" name="pc" aria-label="Počet osôb">${Array.from({ length: maxG }, (_, i) => `<option value="${i + 1}">${i + 1} ${pl(i + 1, 'osoba', 'osoby', 'osôb')}</option>`).join('')}</select>
${menus.length ? `<select class="field" name="mn" aria-label="Menu">${menus.map(m => `<option>${esc(m)}</option>`).join('')}</select>` : ''}</div>
<textarea class="field" name="tx" placeholder="Alergie, odkaz pre nás alebo pesnička, na ktorú si zatancujete" aria-label="Poznámka"></textarea></div>
<button class="send" type="submit">Odoslať odpoveď</button><div class="msg" role="alert"></div></div></form>
<div class="thanks" role="status"></div></div></div></section>
${blocks.join('\n')}`;

    /* ---- interakcie ---- */
    const q = s => root.querySelector(s), qa = s => [...root.querySelectorAll(s)];

    const city = q('.city');
    if (city) { let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647; let c = '', x = 0;
      while (x < 400) { const w = 24 + r() * 40, h = 120 + r() * 260; c += `<rect x="${x.toFixed(0)}" y="${(560 - h).toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" opacity="${(.5 + r() * .5).toFixed(2)}"/>`; x += w + 2; }
      city.innerHTML = c; }

    const cd = q('.cd');
    if (cd && dp) {
      const [hh, mm] = (d.time || '12:00').split(':').map(Number);
      const wed = new Date(dp.y, dp.m - 1, dp.d, hh || 0, mm || 0);
      const tick = () => { let t = wed - Date.now();
        if (t <= 0) { cd.innerHTML = '<div class="done">Už sme<br>svoji</div>'; return; }
        const D = Math.floor(t / 864e5); t -= D * 864e5; const H = Math.floor(t / 36e5); t -= H * 36e5; const M = Math.floor(t / 6e4);
        cd.innerHTML = `<div><b>${D}</b><span>${pl(D, 'deň', 'dni', 'dní')}</span></div><div><b>${H}</b><span>${pl(H, 'hodina', 'hodiny', 'hodín')}</span></div><div><b>${M}</b><span>${pl(M, 'minúta', 'minúty', 'minút')}</span></div>`; };
      tick(); timer = setInterval(tick, 20000);
    }

    qa('.dt .word').forEach((w, i) => w.style.transitionDelay = (i * .15) + 's');
    if (opts.preview || reduce || !('IntersectionObserver' in window)) qa('.rv').forEach(e => e.classList.add('in'));
    else { io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .2, rootMargin: '0px 0px -8% 0px' });
      qa('.rv').forEach(e => io.observe(e)); }

    const mb = q('.mbtn'), menu = q('.menu');
    const setM = o => { menu.classList.toggle('on', o); mb.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; };
    mb.addEventListener('click', () => setM(!menu.classList.contains('on')), sig);
    qa('.menu a').forEach((a, i) => { a.style.transitionDelay = (.15 + i * .05) + 's'; a.addEventListener('click', () => setM(false), sig); });
    addEventListener('keydown', e => { if (e.key === 'Escape') setM(false); }, sig);

    const ph = q('.ph'), nm = q('.names'), bar = q('.bar'), tl = q('.tl'), fill = q('.fill'), evs = qa('.ev');
    const mom = q('.mom'), mfill = q('.mline i'), moms = qa('.mom li:not(.mline)');
    let ticking = false;
    const frame = () => { ticking = false; const y = scrollY, vh = innerHeight;
      bar.style.width = (y / Math.max(1, document.documentElement.scrollHeight - vh) * 100) + '%';
      if (!reduce && y < vh * 1.2) { const p = y / vh; ph.style.transform = `translateY(${y * .35}px) scale(${1 + p * .12})`; nm.style.transform = `translateY(${y * .15}px) scale(${1 - p * .15})`; nm.style.opacity = 1 - p * 1.3; }
      if (tl) { const b = tl.getBoundingClientRect(); fill.style.height = (Math.min(1, Math.max(0, (vh * .65 - b.top) / b.height)) * 100) + '%';
        evs.forEach(ev => { const hit = ev.getBoundingClientRect().top + 8 < vh * .65; ev.classList.toggle('lit', hit); ev.classList.toggle('on', hit || reduce); }); }
      if (mom) { const b = mom.getBoundingClientRect(); mfill.style.height = (Math.min(1, Math.max(0, (vh * .7 - b.top) / b.height)) * 100) + '%';
        moms.forEach(li => li.classList.toggle('on', li.getBoundingClientRect().top + 10 < vh * .7 || reduce)); }
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true, signal: ctl.signal });
    addEventListener('resize', frame, sig); frame();

    const gal = q('.gal');
    if (gal) { const gs = dir => gal.scrollBy({ left: dir * gal.clientWidth * .78, behavior: reduce ? 'auto' : 'smooth' });
      q('.gp').addEventListener('click', () => gs(-1), sig); q('.gn').addEventListener('click', () => gs(1), sig);
      gal.addEventListener('keydown', e => { if (e.key === 'ArrowRight') gs(1); if (e.key === 'ArrowLeft') gs(-1); }, sig); }

    const f = q('.rf'), more = q('.more'), msg = q('.msg'), th = q('.thanks');
    f.addEventListener('change', e => { if (e.target.name === 'c') more.style.display = e.target.value === 'nie' ? 'none' : ''; }, sig);
    f.addEventListener('submit', async e => {
      e.preventDefault(); const el = f.elements, name = el.nm.value.trim(), c = f.querySelector('input[name=c]:checked');
      if (!name) { msg.textContent = 'Prosíme, napíšte svoje meno.'; el.nm.focus(); return; }
      if (!c) { msg.textContent = 'Vyberte jednu z možností.'; return; }
      const att = c.value === 'ano';
      const r = { name: name.slice(0, 120), attending: att, guests: att ? +el.pc.value : 0, menu: att && el.mn ? el.mn.value : '', note: att ? el.tx.value.trim().slice(0, 1000) : '' };
      const btn = f.querySelector('.send'); btn.disabled = true; btn.textContent = 'Odosielam…'; msg.textContent = '';
      try {
        if (opts.onRsvp) await opts.onRsvp(r);
        const first = esc(name.split(' ')[0]);
        th.innerHTML = att
          ? `<h3>Ďakujeme, ${first}</h3><p>Počítame s Vami${r.guests > 1 ? ` (${r.guests} ${pl(r.guests, 'osoba', 'osoby', 'osôb')})` : ''}.${dp ? ` Tešíme sa na Vás ${dp.d}. ${MON[dp.m - 1]}.` : ''}</p>`
          : `<h3>Škoda, ${first}</h3><p>Budete nám chýbať. Ďakujeme za odpoveď.</p>`;
        if (opts.preview) th.innerHTML += '<p class="small">Náhľad: odpoveď sa neuložila.</p>';
        f.style.display = 'none'; th.classList.add('on');
      } catch (err) {
        msg.textContent = 'Odpoveď sa nepodarilo odoslať. Skúste to, prosím, znova.';
        btn.disabled = false; btn.textContent = 'Odoslať odpoveď';
      }
    }, sig);
  };
})();
