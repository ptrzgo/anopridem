import { supabase, photoUrl, PHOTO_BUCKET } from '../supabase.js';
import { navigate } from '../router.js';
import { esc, fmtDate, toLocalInput, fromLocalInput, slugify, toast, uid } from '../util.js';
import { THEMES } from './wedding.js';
import { requireUser, adminShell, bindLogout } from './dashboard.js';

const TABS = [
  ['zaklad', 'Základ'],
  ['program', 'Program'],
  ['sekcie', 'Sekcie'],
  ['fotky', 'Fotky'],
  ['hostia', 'Hostia'],
  ['zdielanie', 'Zdieľanie'],
];

export async function editorPage(app, { id }) {
  app.innerHTML = `<div class="page-loading"><span class="loader"></span></div>`;
  const user = await requireUser();
  if (!user) return;

  const { data: w, error } = await supabase
    .from('weddings')
    .select('*, schedule_items(*), sections(*), photos(*)')
    .eq('id', id)
    .eq('owner_id', user.id)
    .maybeSingle();
  if (error || !w) {
    toast('Pozvánka sa nenašla', 'err');
    return navigate('/admin', { replace: true });
  }
  const bySort = (a, b) => a.sort_order - b.sort_order;
  w.schedule_items.sort(bySort);
  w.sections.sort(bySort);
  w.photos.sort(bySort);

  const state = {
    tab: new URLSearchParams(location.search).get('tab') || 'zaklad',
    w,
    schedule: w.schedule_items.map((s) => ({ ...s })),
    sections: w.sections.map((s) => ({ ...s })),
    photos: w.photos,
    rsvps: null,
  };

  const title = () => [state.w.partner1_name, state.w.partner2_name].filter(Boolean).join(' & ') || state.w.slug;

  function shell() {
    document.title = `${title()} – editor – ÁNO, prídem`;
    app.innerHTML = adminShell(
      user,
      `
      <a href="/admin" data-link class="back">← Moje pozvánky</a>
      <div class="adm-head">
        <div>
          <h1>${esc(title())}</h1>
          <p class="muted">${esc(location.host)}/${esc(state.w.slug)}</p>
        </div>
        <div class="adm-head-actions">
          <span class="pill ${state.w.is_published ? 'pill-on' : ''}">${state.w.is_published ? 'Zverejnená' : 'Koncept'}</span>
          <a class="btn btn-ghost btn-small" href="/${esc(state.w.slug)}" target="_blank" rel="noopener">Náhľad ↗</a>
        </div>
      </div>
      <nav class="tabs">${TABS.map(
        ([k, label]) => `<button data-tab="${k}" class="${state.tab === k ? 'active' : ''}">${label}</button>`
      ).join('')}</nav>
      <div class="tab-body"></div>`
    );
    bindLogout(app);
    app.querySelectorAll('[data-tab]').forEach((b) =>
      b.addEventListener('click', () => {
        state.tab = b.dataset.tab;
        history.replaceState({}, '', `/admin/${id}?tab=${state.tab}`);
        shell();
      })
    );
    const body = app.querySelector('.tab-body');
    ({ zaklad: tabBasic, program: tabSchedule, sekcie: tabSections, fotky: tabPhotos, hostia: tabGuests, zdielanie: tabShare }[
      state.tab
    ] || tabBasic)(body);
  }

  // ---------- Základ ----------
  function tabBasic(body) {
    const x = state.w;
    body.innerHTML = `
    <form class="panel basic-form" novalidate>
      <h2>Snúbenci a téma</h2>
      <div class="grid-2">
        <label>Prvé meno<input name="partner1_name" maxlength="80" value="${esc(x.partner1_name)}"></label>
        <label>Druhé meno<input name="partner2_name" maxlength="80" value="${esc(x.partner2_name)}"></label>
      </div>
      <div class="theme-pick">
        ${Object.entries(THEMES)
          .map(
            ([k, t]) => `<label class="theme-opt theme-opt-${k}">
              <input type="radio" name="theme" value="${k}" ${x.theme === k ? 'checked' : ''}>
              <span class="theme-swatch theme-${k}"></span>
              <span><strong>${esc(t.name)}</strong><small>${esc(t.tagline)}</small></span>
            </label>`
          )
          .join('')}
      </div>

      <h2>Dátum a miesto</h2>
      <label>Dátum a čas obradu (odpočet beží do tohto času)
        <input type="datetime-local" name="wedding_date" value="${esc(toLocalInput(x.wedding_date))}">
      </label>
      <div class="grid-2">
        <label>Miesto obradu<input name="ceremony_place" maxlength="200" value="${esc(x.ceremony_place)}"></label>
        <label>Adresa obradu<input name="ceremony_address" maxlength="300" value="${esc(x.ceremony_address)}"></label>
      </div>
      <div class="grid-2">
        <label>Miesto hostiny<input name="reception_place" maxlength="200" value="${esc(x.reception_place)}"></label>
        <label>Adresa hostiny<input name="reception_address" maxlength="300" value="${esc(x.reception_address)}"></label>
      </div>

      <h2>Váš príbeh</h2>
      <label>Text (odseky oddeľte prázdnym riadkom)
        <textarea name="story" rows="7" maxlength="5000">${esc(x.story)}</textarea>
      </label>

      <h2>Potvrdzovanie účasti</h2>
      <label class="check"><input type="checkbox" name="rsvp_enabled" ${x.rsvp_enabled ? 'checked' : ''}> Zobraziť RSVP formulár</label>
      <label>Termín na potvrdenie (nepovinné)
        <input type="date" name="rsvp_deadline" value="${esc(x.rsvp_deadline || '')}">
      </label>

      <div class="sticky-save"><button class="btn" type="submit">Uložiť zmeny</button></div>
    </form>`;

    body.querySelector('form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const f = e.target.elements;
      const patch = {
        partner1_name: f.partner1_name.value.trim(),
        partner2_name: f.partner2_name.value.trim(),
        theme: f.theme.value,
        wedding_date: fromLocalInput(f.wedding_date.value),
        ceremony_place: f.ceremony_place.value.trim() || null,
        ceremony_address: f.ceremony_address.value.trim() || null,
        reception_place: f.reception_place.value.trim() || null,
        reception_address: f.reception_address.value.trim() || null,
        story: f.story.value.trim() || null,
        rsvp_enabled: f.rsvp_enabled.checked,
        rsvp_deadline: f.rsvp_deadline.value || null,
      };
      const { error } = await supabase.from('weddings').update(patch).eq('id', id);
      if (error) return toast('Uloženie zlyhalo', 'err');
      Object.assign(state.w, patch);
      toast('Uložené');
      shell();
    });
  }

  // ---------- Zoznamy (program, sekcie) ----------
  async function saveList(table, items, originalIds, mapRow) {
    const keep = new Set(items.map((i) => i.id));
    const removed = originalIds.filter((x) => !keep.has(x));
    if (removed.length) {
      const { error } = await supabase.from(table).delete().in('id', removed);
      if (error) throw error;
    }
    if (items.length) {
      const rows = items.map((it, i) => ({ id: it.id, wedding_id: id, sort_order: i, ...mapRow(it) }));
      const { error } = await supabase.from(table).upsert(rows);
      if (error) throw error;
    }
  }

  function listEditor(body, { key, table, heading, hint, emptyText, addLabel, newItem, rowHtml, readRow, mapRow }) {
    const originalIds = state[key].map((i) => i.id);
    const draw = () => {
      body.innerHTML = `
      <div class="panel">
        <h2>${heading}</h2>
        <p class="muted">${hint}</p>
        <div class="rows">${
          state[key]
            .map(
              (it, i) => `<div class="row-item" data-i="${i}">
                <div class="row-fields">${rowHtml(it)}</div>
                <div class="row-actions">
                  <button type="button" class="icon-btn" data-up title="Posunúť vyššie" ${i === 0 ? 'disabled' : ''}>↑</button>
                  <button type="button" class="icon-btn" data-down title="Posunúť nižšie" ${i === state[key].length - 1 ? 'disabled' : ''}>↓</button>
                  <button type="button" class="icon-btn danger" data-del title="Odstrániť">×</button>
                </div>
              </div>`
            )
            .join('') || `<p class="muted">${emptyText}</p>`
        }</div>
        <button type="button" class="btn btn-ghost" data-add>${addLabel}</button>
        <div class="sticky-save"><button type="button" class="btn" data-save>Uložiť</button></div>
      </div>`;
      const sync = () =>
        body.querySelectorAll('.row-item').forEach((el) => Object.assign(state[key][+el.dataset.i], readRow(el)));
      body.querySelector('[data-add]').onclick = () => {
        sync();
        state[key].push(newItem());
        draw();
      };
      body.querySelectorAll('.row-item').forEach((el) => {
        const i = +el.dataset.i;
        const arr = state[key];
        el.querySelector('[data-del]').onclick = () => {
          sync();
          arr.splice(i, 1);
          draw();
        };
        el.querySelector('[data-up]').onclick = () => {
          sync();
          [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
          draw();
        };
        el.querySelector('[data-down]').onclick = () => {
          sync();
          [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
          draw();
        };
      });
      body.querySelector('[data-save]').onclick = async () => {
        sync();
        try {
          await saveList(table, state[key], originalIds, mapRow);
          originalIds.splice(0, originalIds.length, ...state[key].map((i) => i.id));
          toast('Uložené');
        } catch (e) {
          console.error(e);
          toast('Uloženie zlyhalo', 'err');
        }
      };
    };
    draw();
  }

  function tabSchedule(body) {
    listEditor(body, {
      key: 'schedule',
      table: 'schedule_items',
      heading: 'Program dňa',
      hint: 'Jednotlivé body harmonogramu. Poradie zmeníte šípkami.',
      emptyText: 'Program je zatiaľ prázdny.',
      addLabel: '+ Pridať bod programu',
      newItem: () => ({ id: uid(), time_label: '', title: '', description: '', location: '' }),
      rowHtml: (it) => `
        <div class="grid-time">
          <label>Čas<input data-f="time_label" maxlength="30" value="${esc(it.time_label)}" placeholder="15:00"></label>
          <label>Názov<input data-f="title" maxlength="200" value="${esc(it.title)}" placeholder="Obrad"></label>
        </div>
        <label>Popis<input data-f="description" maxlength="500" value="${esc(it.description)}"></label>
        <label>Miesto<input data-f="location" maxlength="200" value="${esc(it.location)}"></label>`,
      readRow: (el) => Object.fromEntries([...el.querySelectorAll('[data-f]')].map((i) => [i.dataset.f, i.value])),
      mapRow: (it) => ({
        time_label: it.time_label.trim(),
        title: it.title.trim() || 'Bez názvu',
        description: it.description?.trim() || null,
        location: it.location?.trim() || null,
      }),
    });
  }

  function tabSections(body) {
    listEditor(body, {
      key: 'sections',
      table: 'sections',
      heading: 'Vlastné sekcie',
      hint: 'Napríklad dress code, ubytovanie, dary, parkovanie alebo časté otázky.',
      emptyText: 'Zatiaľ žiadne sekcie.',
      addLabel: '+ Pridať sekciu',
      newItem: () => ({ id: uid(), title: '', body: '', is_visible: true, kind: 'text' }),
      rowHtml: (it) => `
        <label>Nadpis<input data-f="title" maxlength="120" value="${esc(it.title)}" placeholder="Dress code"></label>
        <label>Text<textarea data-f="body" rows="4" maxlength="5000">${esc(it.body)}</textarea></label>
        <label class="check"><input type="checkbox" data-f="is_visible" ${it.is_visible ? 'checked' : ''}> Zobraziť na stránke</label>`,
      readRow: (el) =>
        Object.fromEntries(
          [...el.querySelectorAll('[data-f]')].map((i) => [i.dataset.f, i.type === 'checkbox' ? i.checked : i.value])
        ),
      mapRow: (it) => ({
        title: it.title.trim(),
        body: it.body?.trim() || null,
        is_visible: !!it.is_visible,
        kind: it.kind || 'text',
      }),
    });
  }

  // ---------- Fotky ----------
  function tabPhotos(body) {
    const draw = () => {
      body.innerHTML = `
      <div class="panel">
        <h2>Fotky</h2>
        <p class="muted">JPG, PNG, WebP alebo AVIF do 10 MB. Hviezdičkou nastavíte úvodnú fotku.</p>
        <label class="upload">
          <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple hidden>
          <span class="btn btn-ghost">+ Nahrať fotky</span>
        </label>
        <div class="upload-status muted"></div>
        <div class="photo-grid">${state.photos
          .map(
            (p) => `<div class="photo-item" data-id="${esc(p.id)}">
              <img src="${esc(photoUrl(p.storage_path))}" alt="" loading="lazy">
              <input data-caption maxlength="200" placeholder="Popis" value="${esc(p.caption)}">
              <div class="photo-actions">
                <button type="button" class="icon-btn ${state.w.hero_photo_path === p.storage_path ? 'on' : ''}" data-hero title="Úvodná fotka">★</button>
                <button type="button" class="icon-btn danger" data-del title="Odstrániť">×</button>
              </div>
            </div>`
          )
          .join('')}</div>
      </div>`;

      const input = body.querySelector('input[type=file]');
      input.onchange = async () => {
        const files = [...input.files];
        const status = body.querySelector('.upload-status');
        let i = 0;
        for (const file of files) {
          i++;
          status.textContent = `Nahrávam ${i}/${files.length}…`;
          if (file.size > 10 * 1024 * 1024) {
            toast(`${file.name} je väčší ako 10 MB`, 'err');
            continue;
          }
          const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
          const path = `${id}/${uid()}.${ext}`;
          const up = await supabase.storage.from(PHOTO_BUCKET).upload(path, file, { contentType: file.type });
          if (up.error) {
            console.error(up.error);
            toast(`Nahrávanie ${file.name} zlyhalo`, 'err');
            continue;
          }
          const { data, error } = await supabase
            .from('photos')
            .insert({ wedding_id: id, storage_path: path, sort_order: state.photos.length })
            .select()
            .single();
          if (error) {
            toast('Fotku sa nepodarilo uložiť', 'err');
            continue;
          }
          state.photos.push(data);
        }
        status.textContent = '';
        draw();
      };

      body.querySelectorAll('.photo-item').forEach((el) => {
        const p = state.photos.find((x) => x.id === el.dataset.id);
        el.querySelector('[data-caption]').onchange = async (e) => {
          const caption = e.target.value.trim() || null;
          const { error } = await supabase.from('photos').update({ caption }).eq('id', p.id);
          if (error) return toast('Uloženie zlyhalo', 'err');
          p.caption = caption;
          toast('Popis uložený');
        };
        el.querySelector('[data-hero]').onclick = async () => {
          const val = state.w.hero_photo_path === p.storage_path ? null : p.storage_path;
          const { error } = await supabase.from('weddings').update({ hero_photo_path: val }).eq('id', id);
          if (error) return toast('Uloženie zlyhalo', 'err');
          state.w.hero_photo_path = val;
          draw();
        };
        el.querySelector('[data-del]').onclick = async () => {
          if (!confirm('Odstrániť túto fotku?')) return;
          await supabase.storage.from(PHOTO_BUCKET).remove([p.storage_path]);
          const { error } = await supabase.from('photos').delete().eq('id', p.id);
          if (error) return toast('Odstránenie zlyhalo', 'err');
          if (state.w.hero_photo_path === p.storage_path) {
            await supabase.from('weddings').update({ hero_photo_path: null }).eq('id', id);
            state.w.hero_photo_path = null;
          }
          state.photos = state.photos.filter((x) => x.id !== p.id);
          draw();
        };
      });
    };
    draw();
  }

  // ---------- Hostia ----------
  async function tabGuests(body) {
    body.innerHTML = `<div class="panel"><span class="loader"></span></div>`;
    const { data, error } = await supabase
      .from('rsvps')
      .select('*')
      .eq('wedding_id', id)
      .order('created_at', { ascending: false });
    if (error) {
      body.innerHTML = `<div class="panel"><p class="form-error">Odpovede sa nepodarilo načítať.</p></div>`;
      return;
    }
    state.rsvps = data;
    const yes = data.filter((r) => r.attending);
    const no = data.filter((r) => !r.attending);
    const people = yes.reduce((s, r) => s + (r.guest_count || 0), 0);
    const acc = yes.filter((r) => r.accommodation).length;

    body.innerHTML = `
    <div class="stats">
      <div><strong>${people}</strong><span>osôb príde</span></div>
      <div><strong>${yes.length}</strong><span>potvrdení</span></div>
      <div><strong>${no.length}</strong><span>ospravedlnení</span></div>
      <div><strong>${acc}</strong><span>chce ubytovanie</span></div>
    </div>
    <div class="panel">
      <div class="panel-head">
        <h2>Odpovede hostí</h2>
        ${data.length ? `<button class="btn btn-ghost btn-small" data-csv>Stiahnuť CSV</button>` : ''}
      </div>
      ${
        data.length
          ? `<div class="table-wrap"><table class="rsvp-table">
              <thead><tr><th>Meno</th><th>Účasť</th><th>Osoby</th><th>Sprievod</th><th>Strava</th><th>Ubyt.</th><th>Kontakt</th><th>Odkaz</th><th>Prišlo</th><th></th></tr></thead>
              <tbody>${data
                .map(
                  (r) => `<tr>
                  <td><strong>${esc(r.guest_name)}</strong></td>
                  <td><span class="pill ${r.attending ? 'pill-on' : 'pill-off'}">${r.attending ? 'Príde' : 'Nepríde'}</span></td>
                  <td>${r.attending ? r.guest_count : '–'}</td>
                  <td>${esc(r.companions || '')}</td>
                  <td>${esc(r.dietary || '')}</td>
                  <td>${r.accommodation ? 'áno' : ''}</td>
                  <td>${esc([r.email, r.phone].filter(Boolean).join(', '))}</td>
                  <td class="msg">${esc(r.message || '')}</td>
                  <td class="muted">${esc(fmtDate(r.created_at))}</td>
                  <td><button class="icon-btn danger" data-del="${esc(r.id)}" title="Odstrániť">×</button></td>
                </tr>`
                )
                .join('')}</tbody>
            </table></div>`
          : `<p class="muted">Zatiaľ neprišla žiadna odpoveď. Po zverejnení pošlite hosťom odkaz zo záložky Zdieľanie.</p>`
      }
    </div>`;

    body.querySelector('[data-csv]')?.addEventListener('click', () => {
      const cols = [
        ['guest_name', 'Meno'],
        ['attending', 'Príde'],
        ['guest_count', 'Počet osôb'],
        ['companions', 'Sprievod'],
        ['dietary', 'Strava'],
        ['accommodation', 'Ubytovanie'],
        ['email', 'E-mail'],
        ['phone', 'Telefón'],
        ['message', 'Odkaz'],
        ['created_at', 'Odoslané'],
      ];
      const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const val = (r, k) =>
        k === 'attending' ? (r.attending ? 'áno' : 'nie') : k === 'accommodation' ? (r.accommodation ? 'áno' : '') : r[k];
      const csv =
        '﻿' +
        [cols.map((c) => cell(c[1])).join(';'), ...data.map((r) => cols.map((c) => cell(val(r, c[0]))).join(';'))].join(
          '\r\n'
        );
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      a.download = `hostia-${state.w.slug}.csv`;
      a.click();
      URL.revokeObjectURL(a.href);
    });

    body.querySelectorAll('[data-del]').forEach((b) =>
      b.addEventListener('click', async () => {
        if (!confirm('Odstrániť túto odpoveď? Nedá sa to vrátiť.')) return;
        const { error } = await supabase.from('rsvps').delete().eq('id', b.dataset.del);
        if (error) return toast('Odstránenie zlyhalo', 'err');
        tabGuests(body);
      })
    );
  }

  // ---------- Zdieľanie ----------
  function tabShare(body) {
    const link = `${location.origin}/${state.w.slug}`;
    body.innerHTML = `
    <div class="panel">
      <h2>Zverejnenie</h2>
      <p class="muted">Kým je pozvánka koncept, vidíte ju iba vy po prihlásení. Po zverejnení ju otvorí každý, kto má odkaz, a hostia môžu potvrdzovať účasť.</p>
      <button class="btn ${state.w.is_published ? 'btn-ghost' : ''}" data-publish>
        ${state.w.is_published ? 'Skryť pozvánku (späť na koncept)' : 'Zverejniť pozvánku'}
      </button>
    </div>
    <div class="panel">
      <h2>Odkaz pre hostí</h2>
      <div class="share-link">
        <input readonly value="${esc(link)}">
        <button class="btn btn-small" data-copy>Kopírovať</button>
      </div>
      ${
        navigator.share
          ? `<button class="btn btn-ghost btn-small" data-share>Zdieľať…</button>`
          : ''
      }
    </div>
    <div class="panel">
      <h2>Adresa stránky</h2>
      <form class="slug-form" novalidate>
        <div class="slug-input"><span>${esc(location.host)}/</span><input name="slug" maxlength="60" value="${esc(state.w.slug)}"></div>
        <p class="muted small">Ak adresu zmeníte po odoslaní odkazu hosťom, starý odkaz prestane fungovať.</p>
        <p class="form-error" hidden></p>
        <button class="btn btn-ghost btn-small" type="submit">Zmeniť adresu</button>
      </form>
    </div>
    <div class="panel danger-zone">
      <h2>Odstrániť pozvánku</h2>
      <p class="muted">Natrvalo odstráni stránku, program, sekcie, fotky a všetky odpovede hostí.</p>
      <button class="btn btn-danger btn-small" data-delete>Odstrániť pozvánku</button>
    </div>`;

    body.querySelector('[data-publish]').onclick = async () => {
      const val = !state.w.is_published;
      const { error } = await supabase.from('weddings').update({ is_published: val }).eq('id', id);
      if (error) return toast('Zmena zlyhala', 'err');
      state.w.is_published = val;
      toast(val ? 'Pozvánka je zverejnená' : 'Pozvánka je skrytá');
      shell();
    };
    body.querySelector('[data-copy]').onclick = async () => {
      try {
        await navigator.clipboard.writeText(link);
        toast('Odkaz skopírovaný');
      } catch {
        body.querySelector('.share-link input').select();
      }
    };
    body.querySelector('[data-share]')?.addEventListener('click', () =>
      navigator.share({ title: title(), text: 'Pozývame vás na našu svadbu', url: link }).catch(() => {})
    );
    body.querySelector('.slug-form').onsubmit = async (e) => {
      e.preventDefault();
      const err = e.target.querySelector('.form-error');
      err.hidden = true;
      const slug = slugify(e.target.elements.slug.value);
      if (!/^[a-z0-9-]{3,60}$/.test(slug) || ['admin', 'prihlasenie', 'demo'].includes(slug)) {
        err.textContent = 'Adresa musí mať 3–60 znakov (malé písmená, čísla, pomlčky).';
        err.hidden = false;
        return;
      }
      const { error } = await supabase.from('weddings').update({ slug }).eq('id', id);
      if (error) {
        err.textContent = error.code === '23505' ? 'Táto adresa je už obsadená.' : 'Zmena zlyhala.';
        err.hidden = false;
        return;
      }
      state.w.slug = slug;
      toast('Adresa zmenená');
      shell();
    };
    body.querySelector('[data-delete]').onclick = async () => {
      const typed = prompt(`Pre potvrdenie napíšte adresu pozvánky: ${state.w.slug}`);
      if (typed !== state.w.slug) return;
      if (state.photos.length) {
        await supabase.storage.from(PHOTO_BUCKET).remove(state.photos.map((p) => p.storage_path));
      }
      const { error } = await supabase.from('weddings').delete().eq('id', id);
      if (error) return toast('Odstránenie zlyhalo', 'err');
      toast('Pozvánka odstránená');
      navigate('/admin');
    };
  }

  shell();
}
