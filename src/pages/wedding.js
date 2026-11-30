import { store } from '../store.js';
import { defaults, fill } from '../defaults.js';
import { renderWedding, THEMES } from '../render.js';
import { esc } from '../util.js';

function mount(app) {
  app.innerHTML = '<div id="wedding"></div>';
  return app.firstElementChild;
}

// Verejná stránka svadby: /:slug
export async function weddingPage(app, { slug }) {
  app.innerHTML = `<div class="page-loading"><span class="loader"></span></div>`;
  let w = null;
  try {
    w = await store.getPublic(slug);
  } catch (e) {
    console.error(e);
  }
  if (!w) {
    document.title = 'Stránka sa nenašla – ÁNO, prídem';
    app.innerHTML = `
      <main class="notfound ui">
        <p class="eyebrow">ÁNO, prídem</p>
        <h1>Túto pozvánku sme nenašli</h1>
        <p>Skontrolujte, prosím, odkaz, ktorý ste dostali od snúbencov.</p>
        <a href="/" data-link class="btn btn-ghost">Na úvod</a>
      </main>`;
    return;
  }
  const data = fill(w.data || {}, defaults());
  document.title = `${data.names.a} a ${data.names.b}`;
  const root = mount(app);
  return renderWedding(root, data, {
    banner: w.is_published
      ? ''
      : `Náhľad – stránka zatiaľ nie je zverejnená, vidíte ju len vy. <a href="/admin/${esc(w.id)}?tab=zdielat" data-link>Zverejniť</a>`,
    preview: !w.is_published,
    onRsvp: w.is_published ? (r) => store.addRsvp(w.id, r) : null,
  });
}

// Ukážka motívu: /demo/:theme
export function demoPage(app, { theme }) {
  const data = defaults();
  data.theme = THEMES[theme] ? theme : 'noir';
  document.title = `Ukážka motívu ${THEMES[data.theme].name} – ÁNO, prídem`;
  const root = mount(app);
  const clean = new URLSearchParams(location.search).has('ciste');
  return renderWedding(root, data, {
    banner: clean ? '' : `Ukážka motívu ${esc(THEMES[data.theme].name)} · <a href="/" data-link>ÁNO, prídem</a>`,
    preview: true,
  });
}

// Živý náhľad v editore: /nahlad (dáta prichádzajú cez postMessage)
export function previewPage(app) {
  const root = mount(app);
  let stop = null;
  const onMsg = (e) => {
    if (e.origin !== location.origin || !e.data || e.data.type !== 'sv-data') return;
    const y = scrollY;
    if (stop) stop();
    root.innerHTML = '';
    stop = renderWedding(root, fill(structuredClone(e.data.data), defaults()), { preview: true });
    scrollTo(0, y);
  };
  addEventListener('message', onMsg);
  parent.postMessage({ type: 'sv-ready' }, location.origin);
  return () => {
    removeEventListener('message', onMsg);
    if (stop) stop();
  };
}
