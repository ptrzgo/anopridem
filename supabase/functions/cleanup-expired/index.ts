// Denné mazanie: 2 mesiace po dátume svadby vymaže pozvánku, jej fotky, odpovede hostí a poznámky.
// Ak pár nemá žiadnu ďalšiu pozvánku, vymaže aj jeho účet (e-mail) a zvyšné nahraté súbory.
// Spúšťa ho pg_cron raz denne. Funkcia maže iba to, čomu už lehota uplynula,
// preto nepotrebuje tajný kľúč: opakované zavolanie nič navyše nezmaže.
import { createClient } from 'npm:@supabase/supabase-js@2';

const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const BUCKET = 'wedding-photos';
const MONTHS = 2;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

function expired(date: string | undefined, now: Date) {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const [y, m, d] = date.split('-').map(Number);
  const limit = new Date(Date.UTC(y, m - 1 + MONTHS, d));
  return now >= limit;
}

// cesty k fotkám v úložisku, na ktoré odkazuje obsah pozvánky
function photoPaths(data: unknown): string[] {
  const out = new Set<string>();
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  JSON.stringify(data ?? {}).replace(/"(https?:[^"]+)"/g, (_, url: string) => {
    const i = url.indexOf(marker);
    if (i >= 0) out.add(decodeURIComponent(url.slice(i + marker.length).split('?')[0]));
    return '';
  });
  return [...out];
}

async function listAll(prefix: string): Promise<string[]> {
  const files: string[] = [];
  const { data } = await sb.storage.from(BUCKET).list(prefix, { limit: 1000 });
  for (const f of data ?? []) {
    if (f.id) files.push(`${prefix}/${f.name}`);
    else files.push(...(await listAll(`${prefix}/${f.name}`)));
  }
  return files;
}

Deno.serve(async () => {
  const now = new Date();
  const { data: rows, error } = await sb.from('weddings').select('id, owner_id, slug, data');
  if (error) return json({ error: error.message }, 500);

  const due = (rows ?? []).filter((w) => expired(w.data?.date, now));
  const report: unknown[] = [];
  for (const w of due) {
    const paths = photoPaths(w.data);
    if (paths.length) await sb.storage.from(BUCKET).remove(paths);
    const { error: delErr } = await sb.from('weddings').delete().eq('id', w.id); // odpovede a poznámky sa zmažú kaskádou
    const { count } = await sb.from('weddings').select('id', { count: 'exact', head: true }).eq('owner_id', w.owner_id);
    let account = false;
    if (!delErr && !count) {
      const rest = await listAll(w.owner_id);
      if (rest.length) await sb.storage.from(BUCKET).remove(rest);
      account = !(await sb.auth.admin.deleteUser(w.owner_id)).error;
    }
    report.push({ slug: w.slug, photos: paths.length, deleted: !delErr, account });
  }
  return json({ checked: rows?.length ?? 0, deleted: report });
});
