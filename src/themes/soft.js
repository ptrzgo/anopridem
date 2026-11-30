// Motívy Vánok a Sféra: rovnaká štruktúra, iný vzhľad (triedy .theme-vanok / .theme-sfera).
import { esc, paragraphs, plural } from '../util.js';

const MON = ['januára', 'februára', 'marca', 'apríla', 'mája', 'júna', 'júla', 'augusta', 'septembra', 'októbra', 'novembra', 'decembra'];
const DAYS = ['nedeľa', 'pondelok', 'utorok', 'streda', 'štvrtok', 'piatok', 'sobota'];
const parts = (d) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
  return m ? { y: +m[1], m: +m[2], d: +m[3] } : null;
};
const fmt = (d) => {
  const p = parts(d);
  return p ? `${p.d}. ${MON[p.m - 1]} ${p.y}` : '';
};
const br = (s) => esc(s).replace(/\n/g, '<br>');

export function renderSoft(root, d, opts = {}) {
  const theme = d.theme === 'sfera' ? 'sfera' : 'vanok';
  const a = d.names?.a || '';
  const b = d.names?.b || '';
  const dp = parts(d.date);
  const [hh, mm] = (d.time || '12:00').split(':').map(Number);
  const wed = dp ? new Date(dp.y, dp.m - 1, dp.d, hh || 0, mm || 0) : null;

  const st = d.story || {};
  const stItems = (st.items || []).filter((m) => m.year || m.text);
  const sc = d.schedule || {};
  const items = (sc.items || [])
    .filter((e) => e.time || e.title)
    .slice()
    .sort((x, y) => (x.time || '').localeCompare(y.time || ''));
  const rv = d.rsvp || {};
  const menus = (rv.menus || []).map((m) => m.name).filter(Boolean);
  const maxG = Math.max(1, Math.min(20, +rv.maxGuests || 1));
  const rsvpOpen = !rv.deadline || new Date(rv.deadline + 'T23:59:59') >= new Date();
  const ga = d.gallery || {};
  const photos = (ga.photos || []).filter((p) => p.src || p.caption);
  const co = d.contact || {};

  root.className = `w ui theme-${theme}`;
  root.innerHTML = `
    ${opts.banner ? `<div class="w-banner">${opts.banner}</div>` : ''}
    <header class="w-hero ${d.heroPhoto ? 'has-photo' : ''}" ${d.heroPhoto ? `style="--hero:url('${esc(d.heroPhoto)}')"` : ''}>
      <div class="w-hero-deco" aria-hidden="true"><span></span><span></span><span></span></div>
      <div class="w-hero-inner">
        <h1 class="w-names"><span>${esc(a)}</span><em>&amp;</em><span>${esc(b)}</span></h1>
        ${d.invite ? `<p class="w-invite">${br(d.invite)}</p>` : ''}
        ${dp ? `<p class="w-date">${DAYS[wed.getDay()]}, ${fmt(d.date)}${d.time ? ` · ${esc(d.time)}` : ''}</p>` : ''}
        ${d.place ? `<p class="w-place">${d.placeLabel ? `<small>${esc(d.placeLabel)}</small>` : ''}${esc(d.place)}</p>` : ''}
        ${wed ? `<div class="w-countdown"></div>` : ''}
        <a href="#rsvp" class="w-btn">Potvrdiť účasť</a>
      </div>
    </header>

    ${
      st.hidden
        ? ''
        : `<section class="w-section w-story">
        <h2 class="w-eyebrow">${esc(st.title || 'Náš príbeh')}</h2>
        ${st.text ? `<div class="w-prose">${paragraphs(st.text)}</div>` : ''}
        ${
          stItems.length
            ? `<ol class="w-moments">${stItems
                .map((m) => `<li><b>${esc(m.year)}</b><span>${br(m.text)}</span></li>`)
                .join('')}</ol>`
            : ''
        }
      </section>`
    }

    <section class="w-section w-rsvp" id="rsvp">
      <h2 class="w-eyebrow">${esc(rv.question || 'Prídete?')}</h2>
      ${
        rsvpOpen
          ? `<p class="w-rsvp-lead">${rv.deadline ? `Prosíme o potvrdenie účasti do <strong>${fmt(rv.deadline)}</strong>.` : 'Prosíme o potvrdenie účasti.'}</p>
        <form class="w-form" novalidate>
          <label class="w-field">Meno a priezvisko<input name="nm" maxlength="120" autocomplete="name"></label>
          <div class="w-choice" role="radiogroup" aria-label="Účasť">
            <label><input type="radio" name="c" value="ano"><span>${esc(rv.yes || 'Áno, prídem')}</span></label>
            <label><input type="radio" name="c" value="nie"><span>${esc(rv.no || 'Žiaľ, neprídem')}</span></label>
          </div>
          <div class="w-if-yes">
            <div class="${menus.length ? 'w-row' : ''}">
              <label class="w-field">Počet osôb
                <select name="pc">${Array.from({ length: maxG }, (_, i) => `<option value="${i + 1}">${i + 1} ${plural(i + 1, 'osoba', 'osoby', 'osôb')}</option>`).join('')}</select>
              </label>
              ${menus.length ? `<label class="w-field">Menu<select name="mn">${menus.map((m) => `<option>${esc(m)}</option>`).join('')}</select></label>` : ''}
            </div>
            <label class="w-field">Poznámka<textarea name="tx" rows="3" maxlength="1000" placeholder="Alergie, odkaz pre nás alebo pesnička, na ktorú si zatancujete"></textarea></label>
          </div>
          <p class="w-form-error" role="alert" hidden></p>
          <button class="w-btn" type="submit">Odoslať odpoveď</button>
        </form>`
          : `<p class="w-rsvp-lead">Potvrdzovanie účasti je už uzavreté. Ak potrebujete niečo zmeniť, ozvite sa nám priamo.</p>`
      }
    </section>

    ${
      !sc.hidden && items.length
        ? `<section class="w-section w-schedule">
        <h2 class="w-eyebrow">${esc(sc.title || 'Harmonogram')}</h2>
        <ol class="w-timeline">${items
          .map((e) => `<li><span class="w-tl-time">${esc(e.time)}</span><div class="w-tl-body"><h4>${esc(e.title)}</h4></div></li>`)
          .join('')}</ol>
        ${sc.note ? `<p class="w-note">${br(sc.note)}</p>` : ''}
      </section>`
        : ''
    }

    ${(d.sections || [])
      .filter((s) => !s.hidden)
      .map((s) => {
        const cards = (s.cards || []).filter((c) => c.title || c.subtitle || c.text);
        return `<section class="w-section w-custom">
          <h2 class="w-eyebrow">${esc(s.title)}</h2>
          ${s.text ? `<div class="w-prose">${paragraphs(s.text)}</div>` : ''}
          ${
            cards.length
              ? `<div class="w-cards">${cards
                  .map(
                    (c) => `<article class="w-card">
                ${c.title ? `<h3>${esc(c.title)}</h3>` : ''}
                ${c.subtitle ? `<p class="w-card-place">${esc(c.subtitle)}</p>` : ''}
                ${c.text ? `<div class="w-card-text">${paragraphs(c.text)}</div>` : ''}
              </article>`
                  )
                  .join('')}</div>`
              : ''
          }
        </section>`;
      })
      .join('')}

    ${
      !ga.hidden && photos.length
        ? `<section class="w-section w-gallery-wrap">
        <h2 class="w-eyebrow">${esc(ga.title || 'Fotky')}</h2>
        ${ga.text ? `<div class="w-prose">${paragraphs(ga.text)}</div>` : ''}
        <div class="w-gallery">${photos
          .map((p) =>
            p.src
              ? `<figure><img loading="lazy" src="${esc(p.src)}" alt="${esc(p.caption || '')}">${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}</figure>`
              : `<figure class="w-ph"><div></div>${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}</figure>`
          )
          .join('')}</div>
      </section>`
        : ''
    }

    <footer class="w-footer">
      <h2 class="w-footer-names">${esc(co.title || `${a} & ${b}`)}</h2>
      ${co.text ? `<div class="w-prose">${paragraphs(co.text)}</div>` : ''}
      ${co.footnote ? `<p class="w-footnote">${br(co.footnote)}</p>` : ''}
      <p class="w-footer-brand">Pozvánka od <a href="/">ÁNO, prídem</a></p>
    </footer>`;

  // Odpočet
  let timer = null;
  const cd = root.querySelector('.w-countdown');
  if (cd && wed) {
    const tick = () => {
      const diff = wed - Date.now();
      if (diff <= 0) {
        cd.innerHTML = `<p class="w-cd-done">${diff > -864e5 ? 'Dnes je ten deň!' : 'Už sme svoji'}</p>`;
        clearInterval(timer);
        return;
      }
      const D = Math.floor(diff / 864e5);
      const H = Math.floor((diff / 36e5) % 24);
      const M = Math.floor((diff / 6e4) % 60);
      const S = Math.floor((diff / 1e3) % 60);
      const cell = (n, l) => `<div><strong>${n}</strong><span>${l}</span></div>`;
      cd.innerHTML =
        cell(D, plural(D, 'deň', 'dni', 'dní')) +
        cell(H, plural(H, 'hodina', 'hodiny', 'hodín')) +
        cell(M, plural(M, 'minúta', 'minúty', 'minút')) +
        cell(S, plural(S, 'sekunda', 'sekundy', 'sekúnd'));
    };
    tick();
    timer = setInterval(tick, 1000);
  }

  // RSVP
  const f = root.querySelector('.w-form');
  if (f) {
    const more = f.querySelector('.w-if-yes');
    f.addEventListener('change', (e) => {
      if (e.target.name === 'c') more.hidden = e.target.value === 'nie';
    });
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = f.querySelector('.w-form-error');
      err.hidden = true;
      const el = f.elements;
      const name = el.nm.value.trim();
      const c = f.querySelector('input[name=c]:checked');
      if (!name || !c) {
        err.textContent = !name ? 'Prosíme, napíšte svoje meno.' : 'Vyberte jednu z možností.';
        err.hidden = false;
        return;
      }
      const att = c.value === 'ano';
      const r = {
        name: name.slice(0, 120),
        attending: att,
        guests: att ? +el.pc.value : 0,
        menu: att && el.mn ? el.mn.value : '',
        note: att ? el.tx.value.trim().slice(0, 1000) : '',
      };
      const btn = f.querySelector('button[type=submit]');
      btn.disabled = true;
      btn.textContent = 'Odosielam…';
      try {
        if (opts.onRsvp) await opts.onRsvp(r);
        const first = esc(name.split(' ')[0]);
        f.outerHTML = `<div class="w-thanks">
          <p class="w-thanks-big">${att ? `Ďakujeme, ${first}` : `Škoda, ${first}`}</p>
          <p>${att ? `Počítame s vami${r.guests > 1 ? ` (${r.guests} ${plural(r.guests, 'osoba', 'osoby', 'osôb')})` : ''}.${dp ? ` Tešíme sa ${dp.d}. ${MON[dp.m - 1]}.` : ''}` : 'Budete nám chýbať. Ďakujeme za odpoveď.'}</p>
          ${opts.preview ? '<p class="w-footnote">Náhľad: odpoveď sa neuložila.</p>' : ''}
        </div>`;
      } catch (e2) {
        console.error(e2);
        err.textContent = 'Odpoveď sa nepodarilo odoslať. Skúste to, prosím, znova.';
        err.hidden = false;
        btn.disabled = false;
        btn.textContent = 'Odoslať odpoveď';
      }
    });
  }

  return () => clearInterval(timer);
}
