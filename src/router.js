// Jednoduchý router nad History API. Každá stránka môže vrátiť cleanup funkciu.
import { stripBase } from './base.js';
let cleanup = null;
let routes = [];

export function defineRoutes(list) {
  routes = list.map(([pattern, handler]) => {
    const keys = [];
    const re = new RegExp(
      '^' +
        pattern.replace(/\/:([a-zA-Z]+)/g, (_, k) => {
          keys.push(k);
          return '/([^/]+)';
        }) +
        '/?$'
    );
    return { re, keys, handler };
  });
}

export function navigate(path, { replace = false } = {}) {
  if (replace) history.replaceState({}, '', path);
  else history.pushState({}, '', path);
  render();
}

export async function render() {
  if (typeof cleanup === 'function') cleanup();
  cleanup = null;
  const path = stripBase(decodeURIComponent(location.pathname));
  const app = document.getElementById('app');
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) {
      const params = Object.fromEntries(r.keys.map((k, i) => [k, m[i + 1]]));
      window.scrollTo(0, 0);
      cleanup = await r.handler(app, params);
      return;
    }
  }
}

export function startRouter() {
  window.addEventListener('popstate', render);
  // Interné odkazy bez reloadu stránky
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-link]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    e.preventDefault();
    navigate(a.getAttribute('href')); // podpriečinok doplní base.js
  });
  render();
}
