// Pošle páru e-mail s kópiou každej odpovede hosťa (záloha mimo databázy).
// Volá ho databázový trigger private.rsvp_notify() cez pg_net hneď po uložení odpovede.
// Ochrana: e-mail sa pošle len raz a len pre odpoveď mladšiu ako 10 minút (stĺpec notified_at).
// Tajné nastavenia funkcie (Supabase → Edge Functions → Secrets):
//   RESEND_API_KEY    – API kľúč zo služby Resend (bez neho sa e-mail neodošle)
//   MAIL_FROM         – odosielateľ, napr. "ÁNO, prídem <pozvanky@vasadomena.sk>"
//   SITE_URL          – adresa webu, predvolene https://anopridem.netlify.app
import { createClient } from 'npm:@supabase/supabase-js@2';

const SB_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const RESEND = Deno.env.get('RESEND_API_KEY');
const FROM = Deno.env.get('MAIL_FROM') || 'ÁNO, prídem <onboarding@resend.dev>';
const SITE = (Deno.env.get('SITE_URL') || 'https://anopridem.netlify.app').replace(/\/$/, '');

const unesc = (s: string) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const osoby = (n: number) => `${n} ${n === 1 ? 'osoba' : n >= 2 && n <= 4 ? 'osoby' : 'osôb'}`;

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);

  const { id } = await req.json().catch(() => ({}));
  if (!id) return json({ error: 'missing id' }, 400);

  const sb = createClient(SB_URL, SERVICE, { auth: { persistSession: false } });
  const { data: r, error } = await sb
    .from('rsvps')
    .select('id, guest_name, attending, guest_count, menu, note, created_at, weddings(id, owner_id, slug, data)')
    .eq('id', id)
    .single();
  if (error || !r) return json({ error: 'rsvp not found' }, 404);
  if (!RESEND) return json({ skipped: 'RESEND_API_KEY nie je nastavený' });

  // každá odpoveď len raz a iba krátko po odoslaní
  const { data: claimed } = await sb.from('rsvps').update({ notified_at: new Date().toISOString() })
    .eq('id', id).is('notified_at', null).gt('created_at', new Date(Date.now() - 10 * 60_000).toISOString()).select('id');
  if (!claimed?.length) return json({ skipped: 'already notified or too old' });

  // deno-lint-ignore no-explicit-any
  const w: any = Array.isArray(r.weddings) ? r.weddings[0] : r.weddings;
  const { data: u } = await sb.auth.admin.getUserById(w.owner_id);
  const to = u?.user?.email;
  if (!to) return json({ error: 'owner email not found' }, 404);

  const a = w.data?.names?.a || '', b = w.data?.names?.b || '';
  const couple = [a, b].filter(Boolean).join(' a ') || 'vaša svadba';
  const yes = !!r.attending;
  const when = new Date(r.created_at).toLocaleString('sk-SK', { timeZone: 'Europe/Bratislava', dateStyle: 'long', timeStyle: 'short' });
  const rows: [string, string][] = [
    ['Meno', esc(r.guest_name)],
    ['Účasť', yes ? '<b style="color:#3f6b4a">Príde</b>' : '<b style="color:#9b2c1f">Nepríde</b>'],
  ];
  if (yes) rows.push(['Počet osôb', osoby(r.guest_count || 1)]);
  if (yes && r.menu) rows.push(['Menu', esc(r.menu)]);
  if (r.note) rows.push(['Poznámka', esc(r.note).replace(/\n/g, '<br>')]);
  rows.push(['Odoslané', esc(when)]);

  const html = `<!doctype html><html lang="sk"><body style="margin:0;background:#f4f1ec;font-family:Georgia,'Times New Roman',serif;color:#2b2724">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1ec;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fffdf9;border:1px solid #e4ddd2">
<tr><td style="padding:28px 28px 8px;text-align:center">
<div style="font-size:13px;letter-spacing:3px;text-transform:uppercase;color:#8a7d6e">ÁNO, prídem</div>
<h1 style="margin:14px 0 4px;font-weight:400;font-size:26px">Nová odpoveď na pozvánku</h1>
<div style="font-size:15px;color:#6f655b">${esc(couple)}</div>
</td></tr>
<tr><td style="padding:16px 28px 8px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:16px;line-height:1.5">
${rows.map(([k, v]) => `<tr><td style="padding:9px 0;border-bottom:1px solid #eee7dc;color:#8a7d6e;width:120px;vertical-align:top;font-family:Arial,sans-serif;font-size:13px">${k}</td><td style="padding:9px 0;border-bottom:1px solid #eee7dc">${v}</td></tr>`).join('')}
</table></td></tr>
<tr><td style="padding:20px 28px 28px;text-align:center">
<a href="${SITE}/admin/${w.id}" style="display:inline-block;background:#2b2724;color:#fff;text-decoration:none;padding:12px 22px;font-family:Arial,sans-serif;font-size:13px;letter-spacing:1px">Všetky odpovede v administrácii</a>
<p style="margin:18px 0 0;font-family:Arial,sans-serif;font-size:12px;color:#8a7d6e;line-height:1.5">Tento e-mail je záložná kópia odpovede hosťa. Uschovajte si ho, aj keby sa niečo stalo s pozvánkou.</p>
</td></tr></table></td></tr></table></body></html>`;

  const text = `Nová odpoveď na pozvánku (${couple})\n\n` + rows.map(([k, v]) => `${k}: ${unesc(v.replace(/<br>/g, '\n').replace(/<[^>]+>/g, ''))}`).join('\n') + `\n\nVšetky odpovede: ${SITE}/admin/${w.id}`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: FROM,
      to: [to],
      subject: `${r.guest_name} – ${yes ? 'príde' : 'nepríde'}${yes && r.guest_count > 1 ? ` (${osoby(r.guest_count)})` : ''}`,
      html,
      text,
    }),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) await sb.from('rsvps').update({ notified_at: null }).eq('id', id);
  return json({ sent: res.ok, status: res.status, out }, res.ok ? 200 : 502);
});
