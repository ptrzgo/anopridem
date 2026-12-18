import { supabase } from '../supabase.js';
import { store } from '../store.js';
import { navigate } from '../router.js';
import { esc, slugify, toast } from '../util.js';
import { defaults } from '../defaults.js';
import { THEMES } from '../render.js';

const MON = ['januára', 'februára', 'marca', 'apríla', 'mája', 'júna', 'júla', 'augusta', 'septembra', 'októbra', 'novembra', 'decembra'];
const fmt = (d) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || '');
  return m ? `${+m[3]}. ${MON[+m[2] - 1]} ${m[1]}` : '';
};
const RESERVED = ['admin', 'prihlasenie', 'demo', 'nahlad', 'sablony', 'assets', 'favicon', 'podmienky', 'ochrana-udajov'];

export async function dashboardPage(app) {
  document.title = 'Moje pozvánky – ÁNO, prídem';
  app.innerHTML = `<div class="page-loading"><span class="loader"></span></div>`;
  const user = await store.user();
  if (!user) return navigate('/prihlasenie', { replace: true });

  let weddings = [];
  try {
    weddings = await store.listMine(user.id);
  } catch (e) {
    console.error(e);
  }

  app.innerHTML = `
  <div class="adm ui">
    <header class="adm-top">
      <a href="/admin" data-link class="lp-logo">ÁNO, <em>prídem</em></a>
      <div class="adm-user">
        <span class="muted">${esc(user.email)}</span>
        <button class="btn btn-small btn-ghost" data-logout>Odhlásiť</button>
      </div>
    </header>
    <main class="adm-main">
      <div class="adm-head"><h1>Moje pozvánky</h1></div>
      <div class="adm-list">
        ${
          weddings
            .map((w) => {
              const d = w.data || {};
              const names = [d.names?.a, d.names?.b].filter(Boolean).join(' & ') || w.slug;
              return `
          <a class="adm-item" href="/admin/${w.id}" data-link>
            <div>
              <h3>${esc(names)}</h3>
              <p class="muted">/${esc(w.slug)} · ${esc(THEMES[w.theme]?.name || w.theme)}${d.date ? ' · ' + esc(fmt(d.date)) : ''}</p>
            </div>
            <div class="adm-item-meta">
              <span class="pill ${w.is_published ? 'pill-on' : ''}">${w.is_published ? 'Zverejnená' : 'Koncept'}</span>
              <span class="muted">${w.rsvps?.[0]?.count ?? 0} odpovedí</span>
            </div>
          </a>`;
            })
            .join('') || `<p class="muted">Zatiaľ nemáte žiadnu pozvánku. Vytvorte prvú nižšie.</p>`
        }
      </div>

      <section class="panel">
        <h2>Nová pozvánka</h2>
        <form class="new-form" novalidate>
          <div class="grid-2">
            <label>Prvé meno<input name="a" required maxlength="80" placeholder="Jana"></label>
            <label>Druhé meno<input name="b" required maxlength="80" placeholder="Marek"></label>
          </div>
          <label>Adresa stránky
            <div class="slug-input"><span>${esc(location.host)}/</span><input name="slug" required maxlength="60" placeholder="jana-a-marek"></div>
          </label>
          <div class="theme-pick">
            ${Object.entries(THEMES)
              .map(
                ([k, t], i) => `<label class="theme-opt">
                <input type="radio" name="theme" value="${k}" ${i === 0 ? 'checked' : ''}>
                <span class="theme-swatch sw-${k}"></span>
                <span><strong>${esc(t.name)}</strong><small>${esc(t.tagline)}</small></span>
              </label>`
              )
              .join('')}
          </div>
          <p class="muted small">Pozvánka sa vytvorí so vzorovým obsahom, ktorý si v editore prepíšete. Motív môžete kedykoľvek zmeniť.</p>
          <p class="form-error" hidden></p>
          <button class="btn" type="submit">Vytvoriť pozvánku</button>
        </form>
      </section>
    </main>
  </div>`;

  app.querySelector('[data-logout]').addEventListener('click', async () => {
    await supabase.auth.signOut();
    navigate('/');
  });

  const form = app.querySelector('.new-form');
  const slugEl = form.elements.slug;
  let touched = false;
  slugEl.addEventListener('input', () => (touched = true));
  const auto = () => {
    if (touched) return;
    slugEl.value = slugify([form.elements.a.value.trim(), form.elements.b.value.trim()].filter(Boolean).join(' a '));
  };
  form.elements.a.addEventListener('input', auto);
  form.elements.b.addEventListener('input', auto);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = form.querySelector('.form-error');
    err.hidden = true;
    const a = form.elements.a.value.trim();
    const b = form.elements.b.value.trim();
    const slug = slugify(slugEl.value);
    if (!a || !b) {
      err.textContent = 'Vyplňte obe mená.';
      err.hidden = false;
      return;
    }
    if (!/^[a-z0-9-]{3,60}$/.test(slug) || RESERVED.includes(slug)) {
      err.textContent = 'Adresa musí mať 3–60 znakov (malé písmená, čísla, pomlčky) a nesmie byť rezervovaná.';
      err.hidden = false;
      return;
    }
    const data = defaults();
    data.theme = form.elements.theme.value;
    data.names = { a, b };
    try {
      const row = await store.create({ slug, data });
      toast('Pozvánka vytvorená');
      navigate(`/admin/${row.id}`);
    } catch (e2) {
      err.textContent = e2.message;
      err.hidden = false;
    }
  });
}
