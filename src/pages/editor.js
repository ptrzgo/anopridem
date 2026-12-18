// Editor pozvánky: úprava obsahu so živým náhľadom, prehľad hostí, zdieľanie.
import QRCode from 'qrcode';
import { store as st } from '../store.js';
import { supabase } from '../supabase.js';
import { defaults, fill } from '../defaults.js';
import { THEMES } from '../render.js';
import { navigate } from '../router.js';
import { url as appUrl } from '../base.js';

const TEMPLATE = `<div class="ed">
  <header class="top">
    <div class="brand"><a href="/admin" data-link class="back" id="back">← Moje pozvánky</a><br><b id="wname"></b></div>
    <nav class="tabs" role="tablist">
      <button type="button" role="tab" data-tab="obsah" aria-selected="true">Obsah</button>
      <button type="button" role="tab" data-tab="hostia" aria-selected="false">Hostia <span id="gcount" class="badge" hidden></span></button>
      <button type="button" role="tab" data-tab="zdielat" aria-selected="false">Zdieľať</button>
      <button type="button" role="tab" data-tab="poznamky" aria-selected="false">Poznámky</button>
    </nav>
    <div class="acts">
      <span id="st" class="st"></span>
      <a id="viewlink" class="btn ghost" target="_blank" rel="noopener">Otvoriť ↗</a>
      <button type="button" id="save" class="btn main">Uložiť</button>
      <button type="button" id="out" class="btn ghost">Odhlásiť</button>
    </div>
  </header>

  <main>
    <section id="tab-obsah" class="tab on">
      <div class="split">
        <div id="forms" class="forms"></div>
        <div class="prev" id="prev">
          <div class="prevbar"><span>Náhľad</span><button type="button" class="btn small ghost" id="pvclose">Zavrieť</button></div>
          <div class="phone"><iframe id="pv" src="/nahlad" title="Náhľad stránky"></iframe></div>
        </div>
      </div>
      <button type="button" id="pvbtn" class="pvbtn btn main">Náhľad</button>
    </section>
    <section id="tab-hostia" class="tab" aria-live="polite"></section>
    <section id="tab-zdielat" class="tab"></section>
    <section id="tab-poznamky" class="tab"></section>
  </main>

  <div id="modal" class="modal" hidden role="dialog" aria-modal="true" aria-labelledby="mt">
    <div class="mbox">
      <h2 id="mt">Stránka je uložená</h2>
      <p>Tento odkaz môžete poslať hosťom:</p>
      <div class="linkrow"><input id="mlink" readonly aria-label="Odkaz na stránku"><button type="button" class="btn main" id="mcopy">Kopírovať</button></div>
      <div class="mact"><button type="button" class="btn main" id="mpub">Zverejniť stránku</button><button type="button" class="btn ghost" id="mshare">Ďalšie možnosti zdieľania</button><button type="button" class="btn ghost" id="mclose">Pokračovať v úpravách</button></div>
    </div>
  </div>
</div>`;

export async function editorPage(app, { id }) {
  app.innerHTML = `<div class="page-loading"><span class="loader"></span></div>`;
  const user = await st.user();
  if (!user) return navigate('/prihlasenie', { replace: true });
  const row = await st.load(id).catch(() => null);
  if (!row) return navigate('/admin', { replace: true });

  app.innerHTML = TEMPLATE;
  const root = app.querySelector('.ed');
  const $ = s => root.querySelector(s);
  const ac = new AbortController(); const sig = { signal: ac.signal };
  const MON = ['januára', 'februára', 'marca', 'apríla', 'mája', 'júna', 'júla', 'augusta', 'septembra', 'októbra', 'novembra', 'decembra'];
  let W = { id: row.id, slug: row.slug, data: fill(row.data || {}, defaults()), published: row.is_published };
  let dirty = false, rsvps = [], fid = 0, openKeys = new Set(['zaklad']);

  const slugify = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60);
  const linkFor = slug => appUrl('/' + slug);
  const autoSlug = () => slugify(`${W.data.names.a}-${W.data.names.b}`) || 'svadba';

  function h(tag, attrs = {}, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else if (k === 'class') e.className = v;
      else if (v === true) e.setAttribute(k, '');
      else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (const c of kids.flat()) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(c)); }
    return e;
  }

  /* ---------- stav a náhľad ---------- */
  function setSt(t, cls = '') { const s = $('#st'); s.textContent = t; s.className = 'st ' + cls; }
  const pv = $('#pv');
  const post = () => { if (!W.data) return; try { pv.contentWindow.postMessage({ type: 'sv-data', data: W.data }, location.origin); } catch (e) { } };
  addEventListener('message', e => { if (e.origin === location.origin && e.data && e.data.type === 'sv-ready') post(); }, sig);
  let pt;
  function changed() { dirty = true; setSt('Neuložené zmeny', 'warn'); clearTimeout(pt); pt = setTimeout(post, 250); }
  addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } }, sig);

  /* ---------- polia formulára ---------- */
  function field(obj, key, label, type = 'text', extra = {}) {
    const id = 'f' + (++fid);
    if (type === 'checkbox') {
      const i = h('input', { type: 'checkbox', id, checked: !!obj[key] });
      i.addEventListener('change', () => { obj[key] = i.checked; if (extra.after) extra.after(); changed(); });
      return h('label', { class: 'chk', for: id }, i, label);
    }
    if (type === 'photo') return photoField(obj, key, label);
    const i = type === 'textarea' ? h('textarea', { id, rows: extra.rows || 3 }) : h('input', { id, type, ...(extra.attrs || {}) });
    i.value = obj[key] ?? '';
    i.addEventListener('input', () => { obj[key] = type === 'number' ? (parseInt(i.value, 10) || 0) : i.value; if (extra.after) extra.after(i.value); changed(); });
    return h('label', { class: 'fld', for: id }, h('span', {}, label), i);
  }

  function photoField(obj, key, label) {
    const wrap = h('div', { class: 'fld photo' });
    const draw = () => {
      wrap.innerHTML = ''; const id = 'f' + (++fid);
      const note = h('small', { class: 'note' });
      const file = h('input', { type: 'file', accept: 'image/*', id, class: 'vh' });
      file.addEventListener('change', async () => {
        const f = file.files[0]; if (!f) return; note.textContent = 'Nahrávam a zmenšujem fotku…';
        try { obj[key] = await st.uploadPhoto(f); changed(); draw(); } catch (e) { note.textContent = e.message; }
      });
      const th = h('div', { class: 'thumb' }, obj[key] ? '' : 'Bez fotky');
      if (obj[key]) th.style.backgroundImage = `url("${obj[key]}")`;
      wrap.append(h('span', {}, label), h('div', { class: 'ph-row' }, th, h('div', { class: 'btns' },
        h('label', { class: 'btn small', for: id }, obj[key] ? 'Zmeniť fotku' : 'Nahrať fotku'), file,
        obj[key] ? h('button', { type: 'button', class: 'btn small ghost', onclick: () => { obj[key] = ''; changed(); draw(); } }, 'Odstrániť') : null)), note);
    };
    draw(); return wrap;
  }

  // zoznam položiek s pridaním, mazaním a posunom
  function list(arr, fields, addLabel, blank) {
    const box = h('div', { class: 'list' });
    const draw = () => {
      box.innerHTML = '';
      arr.forEach((it, i) => {
        const tools = h('div', { class: 'tools' },
          h('button', { type: 'button', class: 'ic', title: 'Posunúť vyššie', 'aria-label': 'Posunúť vyššie', disabled: i === 0, onclick: () => { [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]]; changed(); draw(); } }, '↑'),
          h('button', { type: 'button', class: 'ic', title: 'Posunúť nižšie', 'aria-label': 'Posunúť nižšie', disabled: i === arr.length - 1, onclick: () => { [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]]; changed(); draw(); } }, '↓'),
          h('button', { type: 'button', class: 'ic del', title: 'Zmazať', 'aria-label': 'Zmazať', onclick: () => { arr.splice(i, 1); changed(); draw(); } }, '✕'));
        box.append(h('div', { class: 'item' }, h('div', { class: 'ihead' }, h('b', {}, `${i + 1}.`), tools), ...fields.map(f => field(it, f[0], f[1], f[2] || 'text', f[3] || {}))));
      });
      box.append(h('button', { type: 'button', class: 'btn add', onclick: () => {
        arr.push(structuredClone(blank)); changed(); draw();
        const last = box.querySelectorAll('.item'); last[last.length - 1]?.querySelector('input:not([type=file]),textarea')?.focus();
      } }, '+ ' + addLabel));
    };
    draw(); return box;
  }

  // tlačidlo, ktoré vyžaduje druhé kliknutie
  function confirmBtn(label, sure, cls, action) {
    const b = h('button', { type: 'button', class: cls }, label); let t;
    b.addEventListener('click', () => {
      if (b.dataset.arm) { clearTimeout(t); action(); return; }
      b.dataset.arm = 1; b.textContent = sure; t = setTimeout(() => { delete b.dataset.arm; b.textContent = label; }, 3000);
    });
    return b;
  }

  /* ---------- formuláre obsahu ---------- */
  function buildForms() {
    const d = W.data, F = $('#forms');
    F.querySelectorAll('details').forEach(x => { if (x.open) openKeys.add(x.dataset.k); else openKeys.delete(x.dataset.k); });
    F.innerHTML = '';
    const P = (k, title, ...c) => {
      const el = h('details', { 'data-k': k, open: openKeys.has(k) }, h('summary', {}, title), h('div', { class: 'pbody' }, ...c));
      el.addEventListener('toggle', () => el.open ? openKeys.add(k) : openKeys.delete(k));
      return el;
    };

    const datePreview = h('p', { class: 'hint2' });
    const updDate = () => {
      const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d.date || '');
      datePreview.textContent = m ? `Na stránke: ${+m[3]}. ${MON[+m[2] - 1]} ${m[1]}, ${d.time || ''}. Odpočet sa nastaví podľa tohto dátumu a času.` : 'Zadajte dátum, podľa neho sa nastaví odpočet.';
    };
    updDate();

    F.append(
      P('zaklad', 'Základné údaje',
        themeField(),
        h('div', { class: 'row2' }, field(d.names, 'a', 'Prvé meno'), field(d.names, 'b', 'Druhé meno')),
        field(d, 'invite', 'Text pod menami', 'textarea', { rows: 2 }),
        h('div', { class: 'row2' }, field(d, 'date', 'Dátum svadby', 'date', { after: updDate }), field(d, 'time', 'Čas obradu', 'time', { after: updDate })),
        datePreview,
        h('div', { class: 'row2' }, field(d, 'placeLabel', 'Nadpis nad miestom'), field(d, 'place', 'Miesto')),
        field(d, 'heroPhoto', 'Úvodná fotka (ideálne na výšku)', 'photo'),
        d.theme === 'noir' ? field(d, 'bw', 'Zobrazovať fotky čiernobielo', 'checkbox') : null),

      P('pribeh', 'Náš príbeh',
        field(d.story, 'hidden', 'Skryť túto sekciu', 'checkbox'),
        field(d.story, 'title', 'Nadpis'),
        field(d.story, 'text', 'Úvodný text', 'textarea', { rows: 4 }),
        h('h4', {}, 'Míľniky'),
        list(d.story.items, [['year', 'Rok alebo dátum'], ['text', 'Text', 'textarea', { rows: 2 }]], 'Pridať míľnik', { year: '', text: '' })),

      P('rsvp', 'Potvrdenie účasti',
        field(d.rsvp, 'deadline', 'Potvrdiť do', 'date'),
        field(d.rsvp, 'question', 'Otázka'),
        h('div', { class: 'row2' }, field(d.rsvp, 'yes', 'Text tlačidla Áno'), field(d.rsvp, 'no', 'Text tlačidla Nie')),
        field(d.rsvp, 'hideCount', 'Nepýtať sa hostí na počet osôb (každá odpoveď = 1 osoba)', 'checkbox'),
        field(d.rsvp, 'maxGuests', 'Najviac osôb v jednej odpovedi', 'number', { attrs: { min: 1, max: 20 } }),
        h('h4', {}, 'Možnosti menu'),
        h('p', { class: 'hint2' }, 'Ak zoznam vymažete, výber menu sa vo formulári nezobrazí.'),
        list(d.rsvp.menus, [['name', 'Názov menu']], 'Pridať menu', { name: '' })),

      P('program', 'Harmonogram',
        field(d.schedule, 'hidden', 'Skryť túto sekciu', 'checkbox'),
        field(d.schedule, 'title', 'Nadpis'),
        h('p', { class: 'hint2' }, 'Na stránke sa položky zoradia podľa času a striedavo prídu zľava a sprava.'),
        list(d.schedule.items, [['time', 'Čas', 'time'], ['title', 'Názov']], 'Pridať položku', { time: '18:00', title: '' }),
        field(d.schedule, 'note', 'Poznámka pod harmonogramom', 'textarea', { rows: 2 })),

      P('sekcie', 'Sekcie s kartami',
        h('p', { class: 'hint2' }, 'Napríklad Cesta a ubytovanie, Dress code alebo Dary. Každá sekcia môže mať ľubovoľný počet kariet.'),
        ...d.sections.map(sectionEditor),
        h('button', { type: 'button', class: 'btn add', onclick: () => {
          d.sections.push({ title: 'Nová sekcia', hidden: false, text: '', cards: [{ title: 'Nová položka', subtitle: '', text: '' }] });
          openKeys.add('sekcie'); openKeys.add('sek-' + (d.sections.length - 1)); changed(); buildForms();
          $(`details[data-k="sek-${d.sections.length - 1}"] input`)?.focus();
        } }, '+ Pridať novú sekciu')),

      P('fotky', 'Fotky',
        field(d.gallery, 'hidden', 'Skryť túto sekciu', 'checkbox'),
        field(d.gallery, 'title', 'Nadpis'),
        field(d.gallery, 'text', 'Text', 'textarea', { rows: 2 }),
        list(d.gallery.photos, [['src', 'Fotka', 'photo'], ['caption', 'Popis']], 'Pridať fotku', { src: '', caption: '' })),

      P('kontakt', 'Kontakt a päta',
        field(d.contact, 'title', 'Nadpis'),
        field(d.contact, 'text', 'Text (e-mail, telefón, svedkovia)', 'textarea', { rows: 4 }),
        field(d.contact, 'footnote', 'Malý text úplne na konci', 'textarea', { rows: 2 })),

      P('adresa', 'Adresa stránky', slugField())
    );
  }

  function sectionEditor(s, i) {
    const d = W.data, k = 'sek-' + i;
    const sum = h('summary', {}, h('span', {}, s.title || 'Bez názvu'), s.hidden ? h('small', {}, 'skrytá') : null);
    const el = h('details', { class: 'sub', 'data-k': k, open: openKeys.has(k) }, sum, h('div', { class: 'pbody' },
      h('div', { class: 'tools right' },
        h('button', { type: 'button', class: 'btn small ghost', disabled: i === 0, onclick: () => { [d.sections[i - 1], d.sections[i]] = [d.sections[i], d.sections[i - 1]]; changed(); buildForms(); } }, '↑ Vyššie'),
        h('button', { type: 'button', class: 'btn small ghost', disabled: i === d.sections.length - 1, onclick: () => { [d.sections[i + 1], d.sections[i]] = [d.sections[i], d.sections[i + 1]]; changed(); buildForms(); } }, '↓ Nižšie'),
        confirmBtn('Zmazať sekciu', 'Naozaj zmazať?', 'btn small danger', () => { d.sections.splice(i, 1); openKeys.delete(k); changed(); buildForms(); })),
      field(s, 'title', 'Nadpis sekcie', 'text', { after: v => { sum.firstChild.textContent = v || 'Bez názvu'; } }),
      field(s, 'hidden', 'Skryť túto sekciu', 'checkbox'),
      field(s, 'text', 'Úvodný text', 'textarea', { rows: 3 }),
      h('h4', {}, 'Karty'),
      list(s.cards, [['title', 'Nadpis karty'], ['subtitle', 'Zvýraznený riadok (napr. adresa)'], ['text', 'Text', 'textarea', { rows: 2 }]], 'Pridať kartu', { title: '', subtitle: '', text: '' })));
    el.addEventListener('toggle', () => el.open ? openKeys.add(k) : openKeys.delete(k));
    return el;
  }

  function themeField() {
    const d = W.data;
    const box = h('div', { class: 'themes', role: 'radiogroup', 'aria-label': 'Motív' });
    for (const [k, t] of Object.entries(THEMES)) {
      const i = h('input', { type: 'radio', name: 'theme', value: k, checked: d.theme === k });
      i.addEventListener('change', () => { d.theme = k; changed(); buildForms(); });
      box.append(h('label', { title: t.tagline }, i, h('i', { class: 'sw-' + k }), t.name));
    }
    return h('div', { class: 'fld' }, h('span', {}, 'Motív'), box);
  }

  function slugField() {
    const id = 'f' + (++fid);
    const base = location.host + appUrl('/').slice(location.origin.length);
    const inp = h('input', { id, value: W.slug || autoSlug(), autocomplete: 'off', spellcheck: 'false' });
    const note = h('p', { class: 'hint2' }, 'Iba malé písmená bez diakritiky, číslice a pomlčky. Po zmene adresy prestane fungovať starý odkaz.');
    inp.addEventListener('input', () => { W.slugDraft = inp.value; changed(); });
    inp.addEventListener('blur', () => { inp.value = slugify(inp.value) || autoSlug(); W.slugDraft = inp.value; });
    return h('div', { class: 'fld' }, h('label', { for: id }, 'Adresa'), h('div', { class: 'slugrow' }, h('span', {}, base.length > 40 ? '…' + base.slice(-28) : base), inp), note);
  }

  /* ---------- ukladanie ---------- */
  async function save() {
    const btn = $('#save');
    let slug = slugify(W.slugDraft ?? W.slug) || autoSlug();
    if (slug.length < 3) slug = slug + '-svadba';
    btn.disabled = true; setSt('Ukladám…');
    try {
      const r = await st.save({ id: W.id, slug, data: W.data });
      W.slug = r.slug; W.slugDraft = undefined; dirty = false;
      setSt('Uložené', 'ok');
      buildShare(); loadGuests(); updHead();
      showModal();
    } catch (e) { setSt(e.message, 'err'); }
    finally { btn.disabled = false; }
  }

  function showModal() {
    const m = $('#modal'); $('#mlink').value = linkFor(W.slug);
    $('#mpub').hidden = W.published;
    m.hidden = false; $('#mcopy').focus();
  }
  const closeModal = () => { $('#modal').hidden = true; };
  async function copy(text, btn) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const t = h('textarea', {}, text); document.body.append(t); t.select(); document.execCommand('copy'); t.remove(); }
    const o = btn.textContent; btn.textContent = 'Skopírované'; setTimeout(() => btn.textContent = o, 1600);
  }

  /* ---------- zdieľanie ---------- */
  function buildShare() {
    const T = $('#tab-zdielat'); T.innerHTML = '';
    const wrap = h('div', { class: 'wrapc' }, h('h2', {}, 'Zdieľať stránku'));
    if (!W.id) { wrap.append(h('div', { class: 'empty' }, 'Najprv stránku uložte. Potom sa tu objaví odkaz, ktorý môžete poslať hosťom.')); T.append(wrap); return; }
    const link = linkFor(W.slug), d = W.data;
    const msg = `${d.names.a} a ${d.names.b} Vás pozývajú na svadbu. Všetky informácie a potvrdenie účasti nájdete tu: ${link}`;
    const inp = h('input', { readonly: true, value: link, 'aria-label': 'Odkaz na stránku' });
    const cbtn = h('button', { type: 'button', class: 'btn main' }, 'Kopírovať odkaz'); cbtn.onclick = () => copy(link, cbtn);
    const tbtn = h('button', { type: 'button', class: 'btn ghost' }, 'Kopírovať správu pre hostí'); tbtn.onclick = () => copy(msg, tbtn);
    const qr = h('div', { id: 'qrc' });
    const dl = h('button', { type: 'button', class: 'btn small' }, 'Stiahnuť QR kód');
    dl.onclick = () => { const src = qr.querySelector('canvas')?.toDataURL('image/png') || qr.querySelector('img')?.src; if (!src) return; const a = h('a', { href: src, download: `qr-${W.slug}.png` }); document.body.append(a); a.click(); a.remove(); };
    wrap.append(h('div', { class: 'share' },
      h('div', { class: 'panel' },
        h('h3', {}, 'Odkaz na Vašu stránku'),
        h('div', { class: 'linkrow' }, inp, cbtn),
        h('div', { class: 'sbtns' },
          h('a', { class: 'btn', href: link, target: '_blank', rel: 'noopener' }, 'Otvoriť stránku'),
          h('a', { class: 'btn', href: 'https://wa.me/?text=' + encodeURIComponent(msg), target: '_blank', rel: 'noopener' }, 'Poslať cez WhatsApp'),
          h('a', { class: 'btn', href: `mailto:?subject=${encodeURIComponent('Pozvánka na svadbu ' + d.names.a + ' a ' + d.names.b)}&body=${encodeURIComponent(msg)}` }, 'Poslať e-mailom'),
          tbtn),
        W.published ? null : h('p', { class: 'hint2' }, 'Stránka zatiaľ nie je zverejnená. Kým ju nezverejníte, hostia ju neuvidia a nemôžu odpovedať.')),
      h('div', { class: 'qr' }, h('h3', {}, 'QR kód na pozvánky'), qr, dl)));

    const pub = h('button', { type: 'button', class: W.published ? 'btn ghost' : 'btn main' }, W.published ? 'Skryť stránku' : 'Zverejniť stránku');
    pub.onclick = async () => {
      if (dirty) { setSt('Najprv uložte zmeny.', 'warn'); return; }
      pub.disabled = true;
      try { await st.setPublished(W.id, !W.published); W.published = !W.published; setSt(W.published ? 'Stránka je zverejnená' : 'Stránka je skrytá', 'ok'); buildShare(); updHead(); }
      catch (e) { setSt(e.message, 'err'); pub.disabled = false; }
    };
    wrap.append(h('div', { class: 'panel' },
      h('h3', {}, 'Zverejnenie'),
      h('p', { class: 'hint2' }, W.published
        ? 'Stránka je zverejnená. Otvorí ju každý, kto má odkaz, a hostia môžu potvrdzovať účasť.'
        : 'Stránka je koncept. Vidíte ju iba vy po prihlásení.'),
      h('div', { class: 'pubrow' }, h('span', { class: 'pill' + (W.published ? ' on' : '') }, W.published ? 'Zverejnená' : 'Koncept'), pub)));

    wrap.append(h('div', { class: 'panel dz' },
      h('h3', {}, 'Odstrániť pozvánku'),
      h('p', { class: 'hint2' }, 'Natrvalo odstráni stránku, nahrané fotky a všetky odpovede hostí. Nedá sa to vrátiť.'),
      h('div', {}, confirmBtn('Odstrániť pozvánku', 'Naozaj natrvalo odstrániť?', 'btn small danger', async () => {
        try { await st.remove(W.id, W.data); dirty = false; navigate('/admin'); }
        catch (e) { setSt(e.message, 'err'); }
      }))));

    T.append(wrap);
    const canvas = h('canvas');
    qr.append(canvas);
    QRCode.toCanvas(canvas, link, { width: 400, margin: 2, errorCorrectionLevel: 'M', color: { dark: '#000000', light: '#ffffff' } })
      .catch(() => qr.replaceWith(h('p', { class: 'hint2' }, 'QR kód sa nepodarilo vytvoriť.')));
  }

  /* ---------- hostia ---------- */
  let gFilter = 'all', gSearch = '';
  async function loadGuests() {
    if (!W.id) { rsvps = []; drawGuests(); return; }
    try { rsvps = await st.listRsvps(W.id); } catch (e) { rsvps = []; setSt('Odpovede sa nepodarilo načítať: ' + e.message, 'err'); }
    drawGuests();
  }

  function drawGuests() {
    const T = $('#tab-hostia'); T.innerHTML = '';
    const badge = $('#gcount'); badge.hidden = !rsvps.length; badge.textContent = rsvps.length;
    const wrap = h('div', { class: 'wrapc' }, h('h2', {}, 'Hostia'));
    T.append(wrap);
    if (!W.id) { wrap.append(h('div', { class: 'empty' }, 'Po uložení stránky sa tu budú zobrazovať odpovede hostí.')); return; }

    const yes = rsvps.filter(r => r.attending), no = rsvps.filter(r => !r.attending);
    const people = yes.reduce((a, r) => a + (+r.guests || 0), 0);
    wrap.append(h('div', { class: 'stats' },
      h('div', { class: 'stat dark' }, h('b', {}, String(people)), h('span', {}, 'osôb príde spolu')),
      h('div', { class: 'stat' }, h('b', {}, String(yes.length)), h('span', {}, 'odpovedí áno')),
      h('div', { class: 'stat' }, h('b', {}, String(no.length)), h('span', {}, 'odpovedí nie')),
      h('div', { class: 'stat' }, h('b', {}, String(rsvps.length)), h('span', {}, 'odpovedí celkom'))));

    const menus = {};
    yes.forEach(r => { const k = r.menu || 'Neuvedené'; menus[k] = (menus[k] || 0) + (+r.guests || 0); });
    const mk = Object.entries(menus).sort((a, b) => b[1] - a[1]), mmax = Math.max(1, ...mk.map(m => m[1]));
    if (mk.length) wrap.append(h('div', { class: 'panel' }, h('h3', {}, 'Menu pre catering'),
      ...mk.map(([n, c]) => { const t = h('div', { class: 'trk' }, h('i', {})); t.firstChild.style.width = (c / mmax * 100) + '%';
        return h('div', { class: 'mrow' }, h('span', {}, n), t, h('b', {}, `${c} os.`)); })));

    // ručné pridanie hosťa
    const nf = { name: '', att: 'ano', guests: 1, menu: (W.data.rsvp.menus[0] || {}).name || '' };
    const add = h('div', { class: 'panel' }, h('h3', {}, 'Pridať odpoveď ručne'), h('p', { class: 'hint2' }, 'Keď sa niekto ozve telefonicky.'));
    const nIn = h('input', { id: 'ag-n', placeholder: 'Meno a priezvisko' }); nIn.oninput = () => nf.name = nIn.value;
    const aSel = h('select', { id: 'ag-a' }, h('option', { value: 'ano' }, 'Príde'), h('option', { value: 'nie' }, 'Nepríde')); aSel.onchange = () => nf.att = aSel.value;
    const gIn = h('input', { id: 'ag-g', type: 'number', min: 1, max: 20, value: 1 }); gIn.oninput = () => nf.guests = parseInt(gIn.value, 10) || 1;
    const mSel = h('select', { id: 'ag-m' }, ...W.data.rsvp.menus.map(m => h('option', {}, m.name)), h('option', { value: '' }, 'Neuvedené')); mSel.onchange = () => nf.menu = mSel.value;
    const aBtn = h('button', { type: 'button', class: 'btn main' }, 'Pridať');
    aBtn.onclick = async () => {
      if (!nf.name.trim()) { nIn.focus(); return; }
      aBtn.disabled = true;
      try { await st.addRsvp(W.id, { name: nf.name.trim(), attending: nf.att === 'ano', guests: nf.att === 'ano' ? nf.guests : 0, menu: nf.att === 'ano' ? nf.menu : '', note: 'Pridané ručne' }); await loadGuests(); }
      catch (e) { setSt(e.message, 'err'); aBtn.disabled = false; }
    };
    add.append(h('div', { class: 'addg' },
      h('label', { class: 'fld', for: 'ag-n' }, 'Meno', nIn), h('label', { class: 'fld', for: 'ag-a' }, 'Účasť', aSel),
      h('label', { class: 'fld', for: 'ag-g' }, 'Počet osôb', gIn), h('label', { class: 'fld', for: 'ag-m' }, 'Menu', mSel), aBtn));

    // tabuľka
    const search = h('input', { id: 'gs', type: 'search', placeholder: 'Hľadať meno alebo poznámku', value: gSearch });
    const filt = h('select', { id: 'gf' }, h('option', { value: 'all' }, 'Všetci'), h('option', { value: 'yes' }, 'Prídu'), h('option', { value: 'no' }, 'Neprídu'));
    filt.value = gFilter;
    const body = h('tbody');
    const drawRows = () => {
      const s = gSearch.toLowerCase();
      const rows = rsvps.filter(r => (gFilter === 'all' || (gFilter === 'yes') === !!r.attending) && (!s || (r.name + ' ' + (r.note || '')).toLowerCase().includes(s)));
      body.innerHTML = '';
      if (!rows.length) { body.append(h('tr', {}, h('td', { colspan: 7, class: 'full' }, rsvps.length ? 'Nič sa nenašlo.' : 'Zatiaľ žiadne odpovede. Pošlite hosťom odkaz z karty Zdieľať.'))); return; }
      rows.forEach(r => body.append(h('tr', {},
        h('td', { class: 'nm' }, r.name),
        h('td', { 'data-l': 'Účasť' }, h('span', { class: r.attending ? 'yes' : 'no' }, r.attending ? 'Príde' : 'Nepríde')),
        h('td', { class: 'num', 'data-l': 'Osoby' }, String(r.attending ? r.guests : 0)),
        h('td', { 'data-l': 'Menu' }, r.menu || '–'),
        h('td', { class: 'full', 'data-l': 'Poznámka' }, r.note || '–'),
        h('td', { class: 'nowrap', 'data-l': 'Prijaté' }, new Date(r.created_at).toLocaleString('sk-SK', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })),
        h('td', { class: 'act' }, confirmBtn('Zmazať', 'Naozaj?', 'btn small ghost', async () => {
          try { await st.deleteRsvp(r.id); rsvps = rsvps.filter(x => x.id !== r.id); drawGuests(); } catch (e) { setSt(e.message, 'err'); }
        })))));
    };
    search.oninput = () => { gSearch = search.value; drawRows(); };
    filt.onchange = () => { gFilter = filt.value; drawRows(); };
    const csv = h('button', { type: 'button', class: 'btn' }, 'Stiahnuť do Excelu (CSV)');
    csv.onclick = () => {
      const q = v => `"${String(v ?? '').replace(/"/g, '""')}"`;
      const lines = [['Meno', 'Účasť', 'Počet osôb', 'Menu', 'Poznámka', 'Prijaté'].map(q).join(';'),
        ...rsvps.map(r => [r.name, r.attending ? 'Príde' : 'Nepríde', r.attending ? r.guests : 0, r.menu, r.note, new Date(r.created_at).toLocaleString('sk-SK')].map(q).join(';'))];
      const url = URL.createObjectURL(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
      const a = h('a', { href: url, download: `hostia-${W.slug}.csv` }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    };
    const refresh = h('button', { type: 'button', class: 'btn ghost', onclick: loadGuests }, 'Obnoviť');
    wrap.append(h('div', { class: 'panel' }, h('h3', {}, 'Zoznam odpovedí'),
      h('div', { class: 'tbar' }, h('label', { class: 'fld', for: 'gs' }, 'Hľadať', search), h('label', { class: 'fld', for: 'gf' }, 'Zobraziť', filt), refresh, csv),
      h('div', { class: 'tbl' }, h('table', {}, h('thead', {}, h('tr', {}, ...['Meno', 'Účasť', 'Osoby', 'Menu', 'Poznámka', 'Prijaté', ''].map(t => h('th', {}, t)))), body))), add);
    drawRows();
  }


  /* ---------- poznámky (súkromné, ukladajú sa samé) ---------- */
  let notes = null, nTimer, nSaving = false, nAgain = false, nPending = false;
  const nid = () => Math.random().toString(36).slice(2, 10);
  const nStatus = () => $('#nst');
  function nSet(t, cls = '') { const s = nStatus(); if (s) { s.textContent = t; s.className = 'st ' + cls; } }
  function nChanged() { nPending = true; nSet('Ukladám…'); clearTimeout(nTimer); nTimer = setTimeout(nSave, 700); }
  async function nSave() {
    if (!W.id || !notes) return;
    if (nSaving) { nAgain = true; return; }
    nSaving = true; nPending = false;
    try { await st.saveNotes(W.id, notes); if (!nPending) nSet('Uložené', 'ok'); }
    catch (e) { nPending = true; nSet('Nepodarilo sa uložiť: ' + e.message, 'err'); }
    finally { nSaving = false; if (nAgain) { nAgain = false; nSave(); } }
  }
  addEventListener('beforeunload', e => { if (nSaving || nPending) { e.preventDefault(); e.returnValue = ''; } }, sig);

  async function loadNotes() {
    if (notes || !W.id) return drawNotes();
    try { notes = await st.getNotes(W.id); } catch (e) { notes = null; drawNotes(e.message); return; }
    drawNotes();
  }

  function autoGrow(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }

  function drawNotes(err) {
    const T = $('#tab-poznamky'); T.innerHTML = '';
    const wrap = h('div', { class: 'wrapc' }, h('div', { class: 'nhead' }, h('h2', {}, 'Poznámky'), h('span', { id: 'nst', class: 'st' })));
    T.append(wrap);
    if (!W.id) { wrap.append(h('div', { class: 'empty' }, 'Po uložení stránky si tu môžete písať poznámky a zoznamy úloh.')); return; }
    if (err || !notes) { wrap.append(h('div', { class: 'empty' }, 'Poznámky sa nepodarilo načítať. ', h('button', { type: 'button', class: 'btn small', onclick: loadNotes }, 'Skúsiť znova'))); return; }
    wrap.append(h('p', { class: 'hint2' }, 'Súkromné poznámky iba pre vás. Hostia ich nevidia. Všetko sa ukladá automaticky.'));

    const add = (type) => {
      notes.unshift({ id: nid(), type, title: '', text: '', items: type === 'list' ? [{ id: nid(), text: '', done: false }] : [] });
      nChanged(); drawNotes();
      $('#tab-poznamky .ncard input')?.focus();
    };
    wrap.append(h('div', { class: 'nadd' },
      h('button', { type: 'button', class: 'btn main', onclick: () => add('note') }, '+ Nová poznámka'),
      h('button', { type: 'button', class: 'btn', onclick: () => add('list') }, '+ Nový zoznam na odškrtávanie')));

    if (!notes.length) { wrap.append(h('div', { class: 'empty' }, 'Zatiaľ tu nič nie je. Pridajte si prvú poznámku alebo zoznam vecí, ktoré treba vybaviť.')); return; }

    const grid = h('div', { class: 'ngrid' });
    notes.forEach((n, i) => grid.append(noteCard(n, i)));
    wrap.append(grid);
  }

  function noteCard(n, i) {
    const items = n.items || (n.items = []);
    const title = h('input', { class: 'ntitle', placeholder: n.type === 'list' ? 'Názov zoznamu' : 'Nadpis', 'aria-label': 'Nadpis', value: n.title || '' });
    title.addEventListener('input', () => { n.title = title.value; nChanged(); });
    const text = h('textarea', { class: 'ntext', rows: 2, placeholder: n.type === 'list' ? 'Poznámka k zoznamu (nepovinné)' : 'Čo potrebujete…', 'aria-label': 'Text poznámky' });
    text.value = n.text || '';
    text.addEventListener('input', () => { n.text = text.value; autoGrow(text); nChanged(); });
    requestAnimationFrame(() => autoGrow(text));

    const done = items.filter(x => x.done).length;
    const prog = items.length ? h('div', { class: 'nprog' }, h('div', { class: 'trk' }, h('i', { style: `width:${done / items.length * 100}%` })), h('small', {}, `${done} z ${items.length} vybavené`)) : null;

    const listBox = h('div', { class: 'nlist' });
    const drawList = () => {
      listBox.innerHTML = '';
      items.forEach((it, j) => {
        const cb = h('input', { type: 'checkbox', checked: !!it.done, 'aria-label': 'Vybavené' });
        cb.addEventListener('change', () => { it.done = cb.checked; nChanged(); drawNotes(); });
        const inp = h('input', { class: 'nitem' + (it.done ? ' done' : ''), value: it.text || '', placeholder: 'Čo treba vybaviť', 'aria-label': 'Úloha' });
        inp.addEventListener('input', () => { it.text = inp.value; nChanged(); });
        inp.addEventListener('keydown', e => {
          if (e.key === 'Enter') { e.preventDefault(); items.splice(j + 1, 0, { id: nid(), text: '', done: false }); nChanged(); drawList(); listBox.querySelectorAll('.nitem')[j + 1]?.focus(); }
          if (e.key === 'Backspace' && !inp.value && items.length > 1) { e.preventDefault(); items.splice(j, 1); nChanged(); drawList(); listBox.querySelectorAll('.nitem')[Math.max(0, j - 1)]?.focus(); }
        });
        listBox.append(h('div', { class: 'nrow' }, cb, inp,
          h('button', { type: 'button', class: 'ic del', title: 'Odstrániť položku', 'aria-label': 'Odstrániť položku', onclick: () => { items.splice(j, 1); nChanged(); drawNotes(); } }, '✕')));
      });
      listBox.append(h('button', { type: 'button', class: 'btn small ghost nplus', onclick: () => {
        items.push({ id: nid(), text: '', done: false }); nChanged(); drawNotes();
        const c = $('#tab-poznamky').querySelectorAll('.ncard')[i]; const all = c?.querySelectorAll('.nitem'); all?.[all.length - 1]?.focus();
      } }, '+ Pridať položku na odškrtnutie'));
    };
    drawList();

    const tools = h('div', { class: 'tools' },
      h('button', { type: 'button', class: 'ic', title: 'Posunúť dopredu', 'aria-label': 'Posunúť dopredu', disabled: i === 0, onclick: () => { [notes[i - 1], notes[i]] = [notes[i], notes[i - 1]]; nChanged(); drawNotes(); } }, '←'),
      h('button', { type: 'button', class: 'ic', title: 'Posunúť dozadu', 'aria-label': 'Posunúť dozadu', disabled: i === notes.length - 1, onclick: () => { [notes[i + 1], notes[i]] = [notes[i], notes[i + 1]]; nChanged(); drawNotes(); } }, '→'),
      confirmBtn('Zmazať', 'Naozaj?', 'btn small ghost', () => { notes.splice(i, 1); nChanged(); drawNotes(); }));

    return h('div', { class: 'ncard' + (items.length && done === items.length ? ' alldone' : '') },
      h('div', { class: 'ntop' }, title, tools), text, prog, listBox);
  }

  /* ---------- karty ---------- */
  function tab(name) {
    root.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === name));
    root.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.id === 'tab-' + name));
    history.replaceState({}, '', `/admin/${W.id}${name === 'obsah' ? '' : '?tab=' + name}`);
    if (name === 'hostia') loadGuests();
    if (name === 'poznamky') loadNotes();
    scrollTo(0, 0);
  }
  root.querySelectorAll('.tabs button').forEach(b => b.addEventListener('click', () => tab(b.dataset.tab)));

  /* ---------- hlavička ---------- */
  function updHead() {
    const n = `${W.data.names.a} & ${W.data.names.b}`;
    document.title = `${n} – editor – ÁNO, prídem`;
    $('#wname').textContent = n;
    const v = $('#viewlink'); v.href = '/' + W.slug;
  }

  /* ---------- spustenie ---------- */
  buildForms(); buildShare(); drawGuests(); updHead(); post();
  setSt(W.published ? 'Uložené' : 'Uložené, zatiaľ nezverejnené', 'ok');
  loadGuests();
  const startTab = new URLSearchParams(location.search).get('tab');
  if (startTab && $('#tab-' + startTab)) tab(startTab);

  $('#save').addEventListener('click', save);
  $('#out').addEventListener('click', async () => {
    if (dirty) { setSt('Najprv uložte zmeny, alebo kliknite znova na Odhlásiť.', 'warn'); dirty = false; return; }
    await supabase.auth.signOut(); navigate('/');
  });
  $('#back').addEventListener('click', e => {
    if (dirty && !confirm('Máte neuložené zmeny. Naozaj odísť?')) { e.preventDefault(); e.stopPropagation(); }
    else dirty = false;
  }, true);
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save(); }
    if (e.key === 'Escape') { closeModal(); root.classList.remove('showpv'); }
  }, sig);
  $('#mcopy').addEventListener('click', e => copy($('#mlink').value, e.currentTarget));
  $('#mclose').addEventListener('click', closeModal);
  $('#mshare').addEventListener('click', () => { closeModal(); tab('zdielat'); });
  $('#mpub').addEventListener('click', async () => {
    try { await st.setPublished(W.id, true); W.published = true; closeModal(); buildShare(); updHead(); setSt('Stránka je zverejnená', 'ok'); }
    catch (e) { setSt(e.message, 'err'); }
  });
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  $('#pvbtn').addEventListener('click', () => { root.classList.add('showpv'); post(); });
  $('#pvclose').addEventListener('click', () => root.classList.remove('showpv'));

  return () => ac.abort();
}
