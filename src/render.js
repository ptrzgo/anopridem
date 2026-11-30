// Vyberie motív podľa data.theme a vykreslí stránku. Vracia cleanup funkciu.
import { renderNoir } from './themes/noir.js';
import { renderSoft } from './themes/soft.js';
import { renderTerakota } from './themes/terakota.js';

export const THEMES = {
  noir: { name: 'Noir', tagline: 'Čiernobiely, veľká fotka, parallax' },
  vanok: { name: 'Vánok', tagline: 'Vzdušný, jemný, plný svetla' },
  sfera: { name: 'Sféra', tagline: 'Moderná, kruhová, s nočnou eleganciou' },
  terakota: { name: 'Terakota', tagline: 'Papier a terakota, kresby a tieň lístia' },
};

export function renderWedding(root, data, opts = {}) {
  root.className = '';
  root.removeAttribute('style');
  if (data.theme === 'vanok' || data.theme === 'sfera') return renderSoft(root, data, opts);
  const stop = data.theme === 'terakota' ? renderTerakota(root, data, opts) : renderNoir(root, data, opts);
  if (opts.banner) root.insertAdjacentHTML('afterbegin', `<div class="w-banner">${opts.banner}</div>`);
  return stop;
}
