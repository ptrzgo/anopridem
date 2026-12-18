// Vyberie motív podľa data.theme a vykreslí stránku. Vracia cleanup funkciu.
import { renderNoir } from './themes/noir.js';
import { renderTerakota } from './themes/terakota.js';
import { renderRiviera } from './themes/riviera.js';
import { renderBoho } from './themes/boho.js';
import { renderSmaragd } from './themes/smaragd.js';
import { renderArtdeco } from './themes/artdeco.js';
import { renderObalka } from './themes/obalka.js';
import { renderVitraz } from './themes/vitraz.js';
import { renderOpona } from './themes/opona.js';
import { renderAkvarel } from './themes/akvarel.js';
import { renderSlavnost } from './themes/popup.js';
import { renderModerna } from './themes/moderna.js';

export const THEMES = {
  noir: { name: 'Noir', tagline: 'Čiernobiely, veľká fotka, parallax' },
  terakota: { name: 'Terakota', tagline: 'Papier a terakota, kresby a tieň lístia' },
  riviera: { name: 'Riviéra', tagline: 'Majolika, citróny a more' },
  boho: { name: 'Boho', tagline: 'Pampasová tráva, oblúky, rukopis' },
  smaragd: { name: 'Smaragd', tagline: 'Smaragdová a zlatá, kreslené vetvičky' },
  artdeco: { name: 'Art deco', tagline: 'Ružové zlato, vejáre a oblúky' },
  obalka: { name: 'Obálka', tagline: 'Obálka s pečaťou, ktorá sa otvorí' },
  vitraz: { name: 'Vitráž', tagline: 'Gotické okno z farebného skla, ktoré sa otvorí' },
  opona: { name: 'Opona', tagline: 'Divadelná premiéra so zamatovou oponou, ktorá sa zdvihne' },
  akvarel: { name: 'Akvarel', tagline: 'Maľované kvety, ktoré rozkvitnú okolo kartičky' },
  moderna: { name: 'Moderna', tagline: 'Koláž z papierových tvarov a výrazná typografia' },
  slavnost: { name: 'Slávnosť', tagline: 'Papierové divadlo so stanom, lampášmi a srdiečkami' },
};

const RENDER = {
  noir: renderNoir,
  terakota: renderTerakota,
  riviera: renderRiviera,
  boho: renderBoho,
  smaragd: renderSmaragd,
  artdeco: renderArtdeco,
  obalka: renderObalka,
  vitraz: renderVitraz,
  opona: renderOpona,
  akvarel: renderAkvarel,
  moderna: renderModerna,
  slavnost: renderSlavnost,
};

export function renderWedding(root, data, opts = {}) {
  root.className = '';
  root.removeAttribute('style');
  const stop = (RENDER[data.theme] || renderNoir)(root, data, opts);
  if (opts.banner) root.insertAdjacentHTML('afterbegin', `<div class="w-banner">${opts.banner}</div>`);
  return stop;
}
