import { supabase } from '../supabase.js';
import { esc } from '../util.js';
import { THEMES } from '../render.js';
import { legalFooter } from './legal.js';

export function landingPage(app) {
  document.title = 'ÁNO, prídem – digitálne svadobné pozvánky';
  app.innerHTML = `
  <div class="lp ui">
    <div class="lp-top">
    <nav class="lp-nav">
      <a href="/" data-link class="lp-logo-img"><img src="/img/logo-ano-pridem-nav.png" alt="ÁNO, prídem" width="900" height="242"></a>
      <div class="lp-nav-links">
        <a href="#temy">Témy</a>
        <a href="#ako">Ako to funguje</a>
        <a href="#kontakt">Kontakt</a>
        <a href="/prihlasenie" data-link class="lp-nav-login">Prihlásenie</a>
      </div>
    </nav>

    <header class="lp-hero">
      <img class="lp-hero-logo" src="/img/logo-ano-pridem.png" alt="ÁNO, prídem – digitálne svadobné pozvánky" width="1400" height="460">
      <p class="lp-lead">Personalizovaná svadobná pozvánka s vaším príbehom, odpočtom, programom dňa, galériou a potvrdzovaním účasti. Hostia dostanú jeden odkaz, vy prehľad o všetkých odpovediach na jednom mieste.</p>
    </header>
    </div>

    <section class="lp-section" id="temy">
      <div class="th-head">
        <div>
          <p class="lp-eyebrow">Témy</p>
          <h2>Zvoľte si tému pozvánky</h2>
        </div>
        <p class="th-count">${String(Object.keys(THEMES).length).padStart(2, '0')} motívov · každý si otvoríte ako ukážku</p>
      </div>
      <div class="th-grid">
        ${Object.entries(THEMES)
          .map(
            ([key, t], i) => `
          <a class="th" href="/demo/${key}" data-link>
            <figure class="th-img">
              <img src="/img/temy/${key}.webp" alt="Ukážka motívu ${esc(t.name)}" loading="lazy" width="485" height="800">
              <span class="th-cta">Pozrieť ukážku</span>
            </figure>
            <div class="th-cap"><span class="th-no">${String(i + 1).padStart(2, '0')}</span><h3>${esc(t.name)}</h3></div>
            <p class="th-desc">${esc(t.tagline)}</p>
          </a>`
          )
          .join('')}
      </div>
    </section>

    <section class="lp-section lp-features" id="ako">
      <p class="lp-eyebrow">Ako to funguje</p>
      <h2>Všetko podstatné na jednom odkaze</h2>
      <ol class="lp-steps">
        <li><span class="lp-num">01</span><p>Prihlásite sa cez odkaz, ktorý Vám príde e-mailom.</p></li>
        <li><span class="lp-num">02</span><p>Prepíšete texty, dátum, príbeh, harmonogram a nahráte fotky.</p></li>
        <li><span class="lp-num">03</span><p>Kliknete na Uložiť a dostanete odkaz na stránku.</p></li>
        <li><span class="lp-num">04</span><p>Odkaz pošlete hosťom cez WhatsApp, e-mail alebo ako QR kód na pozvánke.</p></li>
        <li><span class="lp-num">05</span><p>Hostia vyplnia potvrdenie účasti a Vy ich odpovede vidíte v karte. Hostia sa nikam neprihlasujú. Stačí im odkaz.</p></li>
      </ol>
    </section>

    <section class="lp-section lp-contact" id="kontakt">
      <p class="lp-eyebrow">Kontakt</p>
      <h2 class="lp-contact-title">Ak vás pozvánka zaujala alebo máte ďalšie otázky, napíšte nám</h2>
      <form class="lp-form" novalidate>
        <div class="lp-row">
          <label>Meno<input name="name" required maxlength="200" autocomplete="name"></label>
          <label>E-mail<input name="email" type="email" required maxlength="200" autocomplete="email"></label>
        </div>
        <label>Správa<textarea name="message" rows="4" maxlength="3000"></textarea></label>
        <p class="form-error" hidden></p>
        <button class="btn" type="submit">Odoslať dopyt</button>
        <p class="lp-form-note">Vaše meno a e-mail použijeme iba na odpoveď na dopyt. Viac v <a href="/ochrana-udajov" data-link>zásadách ochrany osobných údajov</a>.</p>
      </form>
    </section>

    ${legalFooter()}
  </div>`;

  const form = app.querySelector('.lp-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = form.querySelector('.form-error');
    err.hidden = true;
    const fd = new FormData(form);
    const row = {
      name: String(fd.get('name') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      message: String(fd.get('message') || '').trim() || null,
    };
    if (!row.name || !/^\S+@\S+\.\S+$/.test(row.email)) {
      err.textContent = 'Vyplňte, prosím, meno a platný e-mail.';
      err.hidden = false;
      return;
    }
    const btn = form.querySelector('button');
    btn.disabled = true;
    const { error } = await supabase.from('inquiries').insert(row);
    if (error) {
      console.error(error);
      err.textContent = 'Dopyt sa nepodarilo odoslať. Skúste to, prosím, znova.';
      err.hidden = false;
      btn.disabled = false;
      return;
    }
    form.outerHTML = `<div class="lp-thanks"><h3>Ďakujeme!</h3><p>Ozveme sa vám čo najskôr.</p></div>`;
  });
}
