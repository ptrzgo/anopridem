import { supabase, photoUrl } from '../supabase.js';
import { esc, paragraphs, fmtDate, fmtTime, fmtWeekday, plural } from '../util.js';
import { demoWeddings } from '../demo-data.js';

export const THEMES = {
  vanok: { name: 'Vánok', tagline: 'Vzdušná, jemná, plná svetla' },
  sfera: { name: 'Sféra', tagline: 'Moderná, kruhová, s nočnou eleganciou' },
};

async function loadWedding(slug) {
  const { data, error } = await supabase
    .from('weddings')
    .select('*, schedule_items(*), sections(*), photos(*)')
    .eq('slug', slug)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const bySort = (a, b) => a.sort_order - b.sort_order;
  data.schedule_items.sort(bySort);
  data.sections.sort(bySort);
  data.photos.sort(bySort);
  return data;
}

export async function weddingPage(app, { slug }) {
  app.innerHTML = `<div class="page-loading"><span class="loader"></span></div>`;
  let w;
  try {
    w = await loadWedding(slug);
  } catch (e) {
    console.error(e);
  }
  if (!w) {
    document.title = 'Stránka sa nenašla – ÁNO, prídem';
    app.innerHTML = `
      <main class="notfound">
        <p class="eyebrow">ÁNO, prídem</p>
        <h1>Túto pozvánku sme nenašli</h1>
        <p>Skontrolujte, prosím, odkaz, ktorý ste dostali od snúbencov.</p>
        <a href="/" data-link class="btn btn-ghost">Na úvod</a>
      </main>`;
    return;
  }
  return renderWedding(app, w, { preview: !w.is_published });
}

export function demoPage(app, { theme }) {
  const w = demoWeddings[theme] || demoWeddings.vanok;
  return renderWedding(app, w, { demo: true });
}

export function renderWedding(app, w, { demo = false, preview = false } = {}) {
  const names = [w.partner1_name, w.partner2_name].filter(Boolean);
  const title = names.join(' & ') || 'Naša svadba';
  document.title = `${title} – ÁNO, prídem`;
  const theme = THEMES[w.theme] ? w.theme : 'vanok';
  const hero = w.hero_photo_path ? photoUrl(w.hero_photo_path) : '';
  const rsvpOpen =
    w.rsvp_enabled && (!w.rsvp_deadline || new Date(w.rsvp_deadline + 'T23:59:59') >= new Date());

  const mapLink = (place, address) =>
    address
      ? `<a class="w-map" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          [place, address].filter(Boolean).join(', ')
        )}">Zobraziť na mape</a>`
      : '';

  const hasCeremony = w.ceremony_place || w.ceremony_address;
  const hasReception = w.reception_place || w.reception_address;

  app.innerHTML = `
  <div class="w theme-${theme}">
    ${
      demo
        ? `<div class="w-banner">Ukážka témy ${esc(THEMES[theme].name)} · <a href="/" data-link>ÁNO, prídem</a></div>`
        : preview
          ? `<div class="w-banner">Náhľad – stránka zatiaľ nie je zverejnená, vidíte ju len vy. <a href="/admin/${esc(w.id)}" data-link>Späť do editora</a></div>`
          : ''
    }
    <header class="w-hero ${hero ? 'has-photo' : ''}" ${hero ? `style="--hero:url('${esc(hero)}')"` : ''}>
      <div class="w-hero-deco" aria-hidden="true"><span></span><span></span><span></span></div>
      <div class="w-hero-inner">
        <p class="w-kicker">Beriem si ťa</p>
        <h1 class="w-names">
          ${names.length === 2 ? `<span>${esc(names[0])}</span><em>&amp;</em><span>${esc(names[1])}</span>` : esc(title)}
        </h1>
        ${
          w.wedding_date
            ? `<p class="w-date">${esc(fmtWeekday(w.wedding_date))}, ${esc(fmtDate(w.wedding_date))}</p>`
            : ''
        }
        ${w.ceremony_place ? `<p class="w-place">${esc(w.ceremony_place)}</p>` : ''}
        ${w.wedding_date ? `<div class="w-countdown" data-countdown="${esc(w.wedding_date)}"></div>` : ''}
        ${rsvpOpen ? `<a href="#rsvp" class="w-btn">Potvrdiť účasť</a>` : ''}
      </div>
    </header>

    ${
      w.story
        ? `<section class="w-section w-story">
            <p class="w-eyebrow">Náš príbeh</p>
            <div class="w-prose">${paragraphs(w.story)}</div>
          </section>`
        : ''
    }

    ${
      hasCeremony || hasReception
        ? `<section class="w-section w-details">
            <p class="w-eyebrow">Kde a kedy</p>
            <div class="w-cards">
              ${
                hasCeremony
                  ? `<article class="w-card">
                      <h3>Obrad</h3>
                      ${w.wedding_date ? `<p class="w-card-time">${esc(fmtTime(w.wedding_date))}</p>` : ''}
                      ${w.ceremony_place ? `<p class="w-card-place">${esc(w.ceremony_place)}</p>` : ''}
                      ${w.ceremony_address ? `<p class="w-card-addr">${esc(w.ceremony_address)}</p>` : ''}
                      ${mapLink(w.ceremony_place, w.ceremony_address)}
                    </article>`
                  : ''
              }
              ${
                hasReception
                  ? `<article class="w-card">
                      <h3>Hostina</h3>
                      ${w.reception_place ? `<p class="w-card-place">${esc(w.reception_place)}</p>` : ''}
                      ${w.reception_address ? `<p class="w-card-addr">${esc(w.reception_address)}</p>` : ''}
                      ${mapLink(w.reception_place, w.reception_address)}
                    </article>`
                  : ''
              }
            </div>
          </section>`
        : ''
    }

    ${
      w.schedule_items?.length
        ? `<section class="w-section w-schedule">
            <p class="w-eyebrow">Program dňa</p>
            <ol class="w-timeline">
              ${w.schedule_items
                .map(
                  (s) => `<li>
                    <span class="w-tl-time">${esc(s.time_label)}</span>
                    <div class="w-tl-body">
                      <h4>${esc(s.title)}</h4>
                      ${s.description ? `<p>${esc(s.description)}</p>` : ''}
                      ${s.location ? `<p class="w-tl-loc">${esc(s.location)}</p>` : ''}
                    </div>
                  </li>`
                )
                .join('')}
            </ol>
          </section>`
        : ''
    }

    ${(w.sections || [])
      .filter((s) => s.is_visible)
      .map(
        (s) => `<section class="w-section w-custom">
          ${s.title ? `<p class="w-eyebrow">${esc(s.title)}</p>` : ''}
          <div class="w-prose">${paragraphs(s.body)}</div>
        </section>`
      )
      .join('')}

    ${
      w.photos?.length
        ? `<section class="w-section w-gallery-wrap">
            <p class="w-eyebrow">Galéria</p>
            <div class="w-gallery">
              ${w.photos
                .map(
                  (p) =>
                    `<figure><img loading="lazy" src="${esc(photoUrl(p.storage_path))}" alt="${esc(p.caption || '')}">${
                      p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''
                    }</figure>`
                )
                .join('')}
            </div>
          </section>`
        : ''
    }

    ${
      w.rsvp_enabled
        ? `<section class="w-section w-rsvp" id="rsvp">
            <p class="w-eyebrow">Prídete?</p>
            ${
              rsvpOpen
                ? `<p class="w-rsvp-lead">Dajte nám, prosím, vedieť${
                    w.rsvp_deadline ? ` do <strong>${esc(fmtDate(w.rsvp_deadline))}</strong>` : ''
                  }.</p>
                  <form class="w-form" novalidate>
                    <label class="w-field">Meno a priezvisko
                      <input name="guest_name" required maxlength="200" autocomplete="name">
                    </label>
                    <div class="w-choice" role="radiogroup">
                      <label><input type="radio" name="attending" value="yes" required><span>ÁNO, prídem</span></label>
                      <label><input type="radio" name="attending" value="no"><span>Žiaľ, neprídem</span></label>
                    </div>
                    <div class="w-if-yes">
                      <label class="w-field">Počet osôb (vrátane vás)
                        <input name="guest_count" type="number" min="1" max="20" value="1">
                      </label>
                      <label class="w-field">Mená sprievodu
                        <input name="companions" maxlength="1000" placeholder="napr. partner, deti">
                      </label>
                      <label class="w-field">Strava a alergie
                        <input name="dietary" maxlength="1000" placeholder="vegetarián, bezlepková…">
                      </label>
                      <label class="w-check"><input type="checkbox" name="accommodation"> Mám záujem o ubytovanie</label>
                    </div>
                    <div class="w-row">
                      <label class="w-field">E-mail
                        <input name="email" type="email" maxlength="200" autocomplete="email">
                      </label>
                      <label class="w-field">Telefón
                        <input name="phone" type="tel" maxlength="50" autocomplete="tel">
                      </label>
                    </div>
                    <label class="w-field">Odkaz pre nás
                      <textarea name="message" rows="3" maxlength="2000"></textarea>
                    </label>
                    <p class="w-form-error" hidden></p>
                    <button class="w-btn" type="submit">Odoslať odpoveď</button>
                  </form>`
                : `<p class="w-rsvp-lead">Potvrdzovanie účasti je už uzavreté. Ak potrebujete niečo zmeniť, ozvite sa nám priamo.</p>`
            }
          </section>`
        : ''
    }

    <footer class="w-footer">
      <p class="w-footer-names">${esc(title)}</p>
      <p class="w-footer-brand">Pozvánka od <a href="/" data-link>ÁNO, prídem</a></p>
    </footer>
  </div>`;

  // Odpočet
  const cdEl = app.querySelector('[data-countdown]');
  let timer = null;
  if (cdEl) {
    const target = new Date(cdEl.dataset.countdown).getTime();
    const tick = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
        cdEl.innerHTML = `<p class="w-cd-done">${diff > -86400000 ? 'Dnes je ten deň!' : 'Ďakujeme, že ste boli s nami.'}</p>`;
        clearInterval(timer);
        return;
      }
      const d = Math.floor(diff / 86400000);
      const h = Math.floor((diff / 3600000) % 24);
      const m = Math.floor((diff / 60000) % 60);
      const s = Math.floor((diff / 1000) % 60);
      const cell = (n, label) => `<div><strong>${n}</strong><span>${label}</span></div>`;
      cdEl.innerHTML =
        cell(d, plural(d, 'deň', 'dni', 'dní')) +
        cell(h, plural(h, 'hodina', 'hodiny', 'hodín')) +
        cell(m, plural(m, 'minúta', 'minúty', 'minút')) +
        cell(s, plural(s, 'sekunda', 'sekundy', 'sekúnd'));
    };
    tick();
    timer = setInterval(tick, 1000);
  }

  // RSVP
  const form = app.querySelector('.w-form');
  if (form) {
    const ifYes = form.querySelector('.w-if-yes');
    const sync = () => {
      const v = form.querySelector('input[name="attending"]:checked')?.value;
      ifYes.hidden = v === 'no';
    };
    form.addEventListener('change', sync);
    sync();

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = form.querySelector('.w-form-error');
      errEl.hidden = true;
      const fd = new FormData(form);
      const name = String(fd.get('guest_name') || '').trim();
      const att = fd.get('attending');
      if (!name || !att) {
        errEl.textContent = 'Vyplňte, prosím, meno a či prídete.';
        errEl.hidden = false;
        return;
      }
      const attending = att === 'yes';
      const row = {
        wedding_id: w.id,
        guest_name: name,
        attending,
        guest_count: attending ? Math.min(20, Math.max(1, parseInt(fd.get('guest_count'), 10) || 1)) : 0,
        companions: attending ? String(fd.get('companions') || '').trim() || null : null,
        dietary: attending ? String(fd.get('dietary') || '').trim() || null : null,
        accommodation: attending ? fd.get('accommodation') === 'on' : null,
        email: String(fd.get('email') || '').trim() || null,
        phone: String(fd.get('phone') || '').trim() || null,
        message: String(fd.get('message') || '').trim() || null,
      };
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      btn.textContent = 'Odosielam…';

      let error = null;
      if (!demo) ({ error } = await supabase.from('rsvps').insert(row));
      if (error) {
        console.error(error);
        errEl.textContent = preview
          ? 'Stránka ešte nie je zverejnená, odpovede sa dajú odoslať až po zverejnení.'
          : 'Odpoveď sa nepodarilo odoslať. Skúste to, prosím, znova.';
        errEl.hidden = false;
        btn.disabled = false;
        btn.textContent = 'Odoslať odpoveď';
        return;
      }
      form.outerHTML = `<div class="w-thanks">
        <p class="w-thanks-big">${attending ? 'Tešíme sa na vás!' : 'Budete nám chýbať.'}</p>
        <p>Ďakujeme, ${esc(name)}. Vaša odpoveď bola odoslaná${demo ? ' (v ukážke sa neukladá)' : ''}.</p>
      </div>`;
    });
  }

  return () => clearInterval(timer);
}
