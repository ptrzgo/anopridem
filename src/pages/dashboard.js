import { supabase } from '../supabase.js';
import { navigate } from '../router.js';
import { esc, fmtDate, slugify, toast } from '../util.js';
import { THEMES } from './wedding.js';

export async function requireUser() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    navigate('/prihlasenie', { replace: true });
    return null;
  }
  return data.session.user;
}

export function adminShell(user, inner) {
  return `
  <div class="adm">
    <header class="adm-top">
      <a href="/admin" data-link class="lp-logo">ÁNO, <em>prídem</em></a>
      <div class="adm-user">
        <span class="muted">${esc(user.email)}</span>
        <button class="btn btn-small btn-ghost" data-logout>Odhlásiť</button>
      </div>
    </header>
    <main class="adm-main">${inner}</main>
  </div>`;
}

export function bindLogout(app) {
  app.querySelector('[data-logout]')?.addEventListener('click', async () => {
    await supabase.auth.signOut();
    navigate('/');
  });
}

export async function dashboardPage(app) {
  document.title = 'Moje pozvánky – ÁNO, prídem';
  app.innerHTML = `<div class="page-loading"><span class="loader"></span></div>`;
  const user = await requireUser();
  if (!user) return;

  const { data: weddings, error } = await supabase
    .from('weddings')
    .select('id, slug, theme, partner1_name, partner2_name, wedding_date, is_published, rsvps(count)')
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false });
  if (error) console.error(error);

  app.innerHTML = adminShell(
    user,
    `
    <div class="adm-head">
      <h1>Moje pozvánky</h1>
    </div>
    <div class="adm-list">
      ${
        (weddings || [])
          .map(
            (w) => `
        <a class="adm-item" href="/admin/${w.id}" data-link>
          <div>
            <h3>${esc([w.partner1_name, w.partner2_name].filter(Boolean).join(' & ') || w.slug)}</h3>
            <p class="muted">/${esc(w.slug)} · ${esc(THEMES[w.theme]?.name || w.theme)}${w.wedding_date ? ' · ' + esc(fmtDate(w.wedding_date)) : ''}</p>
          </div>
          <div class="adm-item-meta">
            <span class="pill ${w.is_published ? 'pill-on' : ''}">${w.is_published ? 'Zverejnená' : 'Koncept'}</span>
            <span class="muted">${w.rsvps?.[0]?.count ?? 0} odpovedí</span>
          </div>
        </a>`
          )
          .join('') || `<p class="muted">Zatiaľ nemáte žiadnu pozvánku. Vytvorte prvú nižšie.</p>`
      }
    </div>

    <section class="panel">
      <h2>Nová pozvánka</h2>
      <form class="new-form" novalidate>
        <div class="grid-2">
          <label>Prvé meno<input name="p1" required maxlength="80" placeholder="Jana"></label>
          <label>Druhé meno<input name="p2" required maxlength="80" placeholder="Marek"></label>
        </div>
        <div class="grid-2">
          <label>Adresa stránky
            <div class="slug-input"><span>${esc(location.host)}/</span><input name="slug" required maxlength="60" pattern="[a-z0-9-]{3,60}" placeholder="jana-a-marek"></div>
          </label>
          <label>Téma
            <select name="theme">${Object.entries(THEMES)
              .map(([k, t]) => `<option value="${k}">${esc(t.name)}</option>`)
              .join('')}</select>
          </label>
        </div>
        <p class="form-error" hidden></p>
        <button class="btn" type="submit">Vytvoriť pozvánku</button>
      </form>
    </section>`
  );
  bindLogout(app);

  const form = app.querySelector('.new-form');
  const slugEl = form.elements.slug;
  let slugTouched = false;
  slugEl.addEventListener('input', () => (slugTouched = true));
  const autoslug = () => {
    if (slugTouched) return;
    const p1 = form.elements.p1.value.trim();
    const p2 = form.elements.p2.value.trim();
    slugEl.value = slugify([p1, p2].filter(Boolean).join(' a '));
  };
  form.elements.p1.addEventListener('input', autoslug);
  form.elements.p2.addEventListener('input', autoslug);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = form.querySelector('.form-error');
    err.hidden = true;
    const slug = slugify(slugEl.value);
    const reserved = ['admin', 'prihlasenie', 'demo'];
    if (!/^[a-z0-9-]{3,60}$/.test(slug) || reserved.includes(slug)) {
      err.textContent = 'Adresa musí mať 3–60 znakov (malé písmená, čísla, pomlčky) a nesmie byť rezervovaná.';
      err.hidden = false;
      return;
    }
    const { data, error } = await supabase
      .from('weddings')
      .insert({
        slug,
        theme: form.elements.theme.value,
        partner1_name: form.elements.p1.value.trim(),
        partner2_name: form.elements.p2.value.trim(),
      })
      .select('id')
      .single();
    if (error) {
      err.textContent = error.code === '23505' ? 'Táto adresa je už obsadená, zvoľte inú.' : 'Pozvánku sa nepodarilo vytvoriť.';
      err.hidden = false;
      return;
    }
    toast('Pozvánka vytvorená');
    navigate(`/admin/${data.id}`);
  });
}
