// Podpora behu v podpriečinku (napr. testovacia kópia na GitHub Pages: /anopridem/).
// Pri bežnom nasadení na koreň domény (base '/') tento súbor nič nemení.
export const BASE = import.meta.env.BASE_URL.replace(/\/$/, ''); // '' alebo '/anopridem'

// plná adresa v rámci aplikácie, napr. url('/admin') -> https://…/anopridem/admin
export const url = (path = '/') => location.origin + withBase(path);

export function withBase(path) {
  if (!BASE || typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//')) return path;
  if (path === BASE || path.startsWith(BASE + '/')) return path;
  return BASE + path;
}

// cesta pre router bez podpriečinka
export function stripBase(pathname) {
  if (!BASE) return pathname;
  if (pathname === BASE) return '/';
  return pathname.startsWith(BASE + '/') ? pathname.slice(BASE.length) : pathname;
}

if (BASE) {
  // 1) history.pushState / replaceState doplnia podpriečinok
  for (const fn of ['pushState', 'replaceState']) {
    const orig = history[fn].bind(history);
    history[fn] = (state, title, u) => orig(state, title, u == null ? u : withBase(String(u)));
  }

  // 2) absolútne odkazy a obrázky vložené cez innerHTML doplnia podpriečinok
  const fix = (el) => {
    for (const attr of ['href', 'src']) {
      const v = el.getAttribute?.(attr);
      if (v && v.startsWith('/') && !v.startsWith('//')) {
        const nv = withBase(v);
        if (nv !== v) el.setAttribute(attr, nv);
      }
    }
  };
  const scan = (root) => {
    if (root.nodeType !== 1) return;
    fix(root);
    root.querySelectorAll('[href^="/"],[src^="/"]').forEach(fix);
  };
  new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'attributes') fix(m.target);
      else m.addedNodes.forEach(scan);
    }
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['href', 'src'] });
}
