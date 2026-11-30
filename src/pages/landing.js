import { supabase } from '../supabase.js';
import { esc } from '../util.js';
import { THEMES } from '../render.js';

export function landingPage(app) {
  document.title = 'ÁNO, prídem – digitálne svadobné pozvánky';
  app.innerHTML = `
  <div class="lp ui">
    <nav class="lp-nav">
      <a href="/" data-link class="lp-logo">ÁNO, <em>prídem</em></a>
      <div class="lp-nav-links">
        <a href="#temy">Témy</a>
        <a href="#ako">Ako to funguje</a>
        <a href="#kontakt">Kontakt</a>
        <a href="/prihlasenie" data-link class="lp-nav-login">Prihlásenie</a>
      </div>
    </nav>

    <header class="lp-hero">
      <p class="lp-eyebrow">Digitálne svadobné pozvánky</p>
      <h1>Pozvánka, na ktorú<br>sa odpovedá <em>„ÁNO, prídem“</em></h1>
      <p class="lp-lead">Vlastná svadobná stránka s odpočtom, programom dňa, galériou a potvrdzovaním účasti. Hostia dostanú jeden odkaz, vy prehľad o všetkých odpovediach na jednom mieste.</p>
      <div class="lp-cta">
        <a href="#kontakt" class="btn">Chcem pozvánku</a>
        <a href="/demo/vanok" data-link class="btn btn-ghost">Pozrieť ukážku</a>
      </div>
    </header>

    <section class="lp-section" id="temy">
      <p class="lp-eyebrow">Témy</p>
      <h2>Vyberte si náladu</h2>
      <div class="lp-themes">
        ${Object.entries(THEMES)
          .map(
            ([key, t]) => `
          <a class="lp-theme lp-theme-${key}" href="/demo/${key}" data-link>
            <div class="lp-theme-preview theme-${key}" aria-hidden="true">
              <div class="lp-theme-mini">
                <span class="mini-kicker">Svadba</span>
                <span class="mini-names">Jana <em>&amp;</em> Marek</span>
                <span class="mini-date">12. septembra</span>
              </div>
            </div>
            <div class="lp-theme-meta">
              <h3>${esc(t.name)}</h3>
              <p>${esc(t.tagline)}</p>
              <span class="lp-theme-link">Otvoriť ukážku →</span>
            </div>
          </a>`
          )
          .join('')}
      </div>
      <p class="lp-more">Pripravujeme ďalšie motívy: Riviéra, Boho, Smaragd, Art deco, Terakota a Obálka. <a href="/sablony/">Pozrite si ich ukážky →</a></p>
    </section>

    <section class="lp-section lp-features" id="ako">
      <p class="lp-eyebrow">Ako to funguje</p>
      <h2>Všetko podstatné na jednom odkaze</h2>
      <div class="lp-grid">
        <div><span class="lp-num">01</span><h3>Vyberiete tému</h3><p>Noir, Vánok alebo Sféra – každý s vlastnou typografiou, farbami a animáciami.</p></div>
        <div><span class="lp-num">02</span><h3>Upravíte si obsah</h3><p>Mená, dátum, príbeh, harmonogram, vlastné sekcie a fotky. Editor so živým náhľadom v mobile.</p></div>
        <div><span class="lp-num">03</span><h3>Pošlete odkaz</h3><p>Hostia otvoria pozvánku v mobile a odpovedia jedným formulárom.</p></div>
        <div><span class="lp-num">04</span><h3>Máte prehľad</h3><p>Kto príde, koľko osôb, aké menu. QR kód na tlačené pozvánky a export do Excelu.</p></div>
      </div>
    </section>

    <section class="lp-section lp-contact" id="kontakt">
      <p class="lp-eyebrow">Kontakt</p>
      <h2>Napíšte nám o vašej svadbe</h2>
      <form class="lp-form" novalidate>
        <div class="lp-row">
          <label>Meno<input name="name" required maxlength="200" autocomplete="name"></label>
          <label>E-mail<input name="email" type="email" required maxlength="200" autocomplete="email"></label>
        </div>
        <div class="lp-row">
          <label>Telefón<input name="phone" type="tel" maxlength="50" autocomplete="tel"></label>
          <label>Dátum svadby<input name="wedding_date" type="date"></label>
        </div>
        <label>Téma
          <select name="theme">
            <option value="">Ešte neviem</option>
            ${Object.entries(THEMES).map(([k, t]) => `<option value="${k}">${esc(t.name)}</option>`).join('')}
          </select>
        </label>
        <label>Správa<textarea name="message" rows="4" maxlength="3000"></textarea></label>
        <p class="form-error" hidden></p>
        <button class="btn" type="submit">Odoslať dopyt</button>
      </form>
    </section>

    <footer class="lp-footer">
      <span>ÁNO, <em>prídem</em></span>
      <span>Digitálne svadobné pozvánky · Peter Zigo</span>
    </footer>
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
      phone: String(fd.get('phone') || '').trim() || null,
      wedding_date: fd.get('wedding_date') || null,
      theme: fd.get('theme') || null,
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
