import { supabase } from '../supabase.js';
import { navigate } from '../router.js';
import { url as appUrl } from '../base.js';

export async function loginPage(app) {
  document.title = 'Prihlásenie – ÁNO, prídem';
  const { data } = await supabase.auth.getSession();
  if (data.session) return navigate('/admin', { replace: true });

  app.innerHTML = `
  <main class="auth ui">
    <a href="/" data-link class="lp-logo">ÁNO, <em>prídem</em></a>
    <div class="auth-card">
      <h1>Prihlásenie</h1>
      <p class="muted">Zadajte e-mail. Pošleme vám odkaz, cez ktorý sa prihlásite – bez hesla.</p>
      <form class="auth-form" novalidate>
        <label>E-mail<input name="email" type="email" required autocomplete="email" autofocus></label>
        <p class="form-error" hidden></p>
        <button class="btn" type="submit">Poslať prihlasovací odkaz</button>
      </form>
      <p class="muted auth-legal">Prihlásením súhlasíte s <a href="/podmienky" data-link>podmienkami používania</a> a beriete na vedomie <a href="/ochrana-udajov" data-link>zásady ochrany osobných údajov</a>.</p>
    </div>
  </main>`;

  const form = app.querySelector('.auth-form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = form.querySelector('.form-error');
    err.hidden = true;
    const email = String(new FormData(form).get('email') || '').trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      err.textContent = 'Zadajte platný e-mail.';
      err.hidden = false;
      return;
    }
    const btn = form.querySelector('button');
    btn.disabled = true;
    btn.textContent = 'Posielam…';
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: appUrl('/admin') },
    });
    if (error) {
      console.error(error);
      err.textContent =
        error.code === 'over_email_send_rate_limit'
          ? 'Dosiahol sa hodinový limit odoslaných e-mailov. Skúste to, prosím, neskôr.'
          : error.status === 429
            ? 'Odkaz ste si už vyžiadali. Skúste to znova o minútu.'
            : error.code === 'email_address_not_authorized'
              ? 'Na tento e-mail sa zatiaľ nedá poslať odkaz. Kontaktujte, prosím, ÁNO, prídem.'
              : 'Odkaz sa nepodarilo odoslať. Skúste to znova.';
      err.hidden = false;
      btn.disabled = false;
      btn.textContent = 'Poslať prihlasovací odkaz';
      return;
    }
    form.outerHTML = `<div class="auth-sent"><h2>Skontrolujte e-mail</h2><p>Na <strong>${email.replace(/</g, '&lt;')}</strong> sme poslali prihlasovací odkaz. Otvorte ho na tomto zariadení.</p></div>`;
  });
}
