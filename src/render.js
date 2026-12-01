// Vyberie motív podľa data.theme a vykreslí stránku. Vracia cleanup funkciu.
import { renderNoir } from './themes/noir.js';
import { renderTerakota } from './themes/terakota.js';
import { renderRiviera } from './themes/riviera.js';
import { renderBoho } from './themes/boho.js';
import { renderSmaragd } from './themes/smaragd.js';
import { renderArtdeco } from './themes/artdeco.js';
import { renderObalka } from './themes/obalka.js';
import { renderBalicek } from './themes/balicek.js';

export const THEMES = {
  noir: { name: 'Noir', tagline: 'Čiernobiely, veľká fotka, parallax' },
  terakota: { name: 'Terakota', tagline: 'Papier a terakota, kresby a tieň lístia' },
  riviera: { name: 'Riviéra', tagline: 'Majolika, citróny a more' },
  boho: { name: 'Boho', tagline: 'Pampasová tráva, oblúky, rukopis' },
  smaragd: { name: 'Smaragd', tagline: 'Smaragdová a zlatá, kreslené vetvičky' },
  artdeco: { name: 'Art deco', tagline: 'Ružové zlato, vejáre a oblúky' },
  obalka: { name: 'Obálka', tagline: 'Obálka s pečaťou, ktorá sa otvorí' },
  balicek: { name: 'Balíček', tagline: 'Darček so saténovou mašľou, ktorý si hostia rozbalia' },
};

const RENDER = {
  noir: renderNoir,
  terakota: renderTerakota,
  riviera: renderRiviera,
  boho: renderBoho,
  smaragd: renderSmaragd,
  artdeco: renderArtdeco,
  obalka: renderObalka,
  balicek: renderBalicek,
};

export function renderWedding(root, data, opts = {}) {
  root.className = '';
  root.removeAttribute('style');
  const stop = (RENDER[data.theme] || renderNoir)(root, data, opts);
  if (opts.banner) root.insertAdjacentHTML('afterbegin', `<div class="w-banner">${opts.banner}</div>`);
  return stop;
}
