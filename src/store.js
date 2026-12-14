// Práca s dátami v Supabase: svadby, odpovede hostí, fotky.
import { supabase, PHOTO_BUCKET } from './supabase.js';

const ok = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};

async function compress(file, max, quality) {
  if (!file.type.startsWith('image/')) throw new Error('Vyberte, prosím, obrázok.');
  const url = URL.createObjectURL(file);
  const img = await new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error('Obrázok sa nepodarilo načítať.'));
    i.src = url;
  });
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * s);
  c.height = Math.round(img.naturalHeight * s);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  URL.revokeObjectURL(url);
  return new Promise((res) => c.toBlob(res, 'image/jpeg', quality));
}

export const store = {
  async user() {
    const { data } = await supabase.auth.getSession();
    return data.session?.user || null;
  },

  async listMine(userId) {
    return ok(
      await supabase
        .from('weddings')
        .select('id, slug, theme, data, is_published, rsvps(count)')
        .eq('owner_id', userId)
        .order('created_at', { ascending: false })
    );
  },

  async load(id) {
    return ok(await supabase.from('weddings').select('id, slug, theme, data, is_published').eq('id', id).maybeSingle());
  },

  async create({ slug, data }) {
    const { data: row, error } = await supabase
      .from('weddings')
      .insert({ slug, data, theme: data.theme, rsvp_deadline: data.rsvp?.deadline || null })
      .select('id, slug')
      .single();
    if (error) throw new Error(error.code === '23505' ? 'Táto adresa je už obsadená. Zvoľte inú.' : error.message);
    return row;
  },

  async save({ id, slug, data }) {
    const { data: row, error } = await supabase
      .from('weddings')
      .update({ slug, data, theme: data.theme, rsvp_deadline: data.rsvp?.deadline || null })
      .eq('id', id)
      .select('id, slug, is_published')
      .single();
    if (error) {
      if (error.code === '23505') throw new Error('Táto adresa je už obsadená. Zvoľte inú.');
      if (error.code === '23514') throw new Error('Adresa nie je platná alebo je rezervovaná.');
      throw new Error(error.message);
    }
    return row;
  },

  async setPublished(id, value) {
    ok(await supabase.from('weddings').update({ is_published: value }).eq('id', id));
  },

  async remove(id, data) {
    // pokus o zmazanie fotiek z úložiska (zlyhanie nevadí)
    const marker = `/object/public/${PHOTO_BUCKET}/`;
    const urls = [data?.heroPhoto, ...(data?.gallery?.photos || []).map((p) => p.src)].filter(Boolean);
    const paths = urls.filter((u) => u.includes(marker)).map((u) => decodeURIComponent(u.split(marker)[1]));
    if (paths.length) await supabase.storage.from(PHOTO_BUCKET).remove(paths);
    ok(await supabase.from('weddings').delete().eq('id', id));
  },

  async getPublic(slug) {
    // hosť dostane iba jednu svadbu podľa presnej adresy, zoznam svadieb nie je verejný
    return ok(await supabase.rpc('get_wedding', { p_slug: slug })) || null;
  },

  async addRsvp(weddingId, r) {
    ok(
      await supabase.from('rsvps').insert({
        wedding_id: weddingId,
        guest_name: r.name,
        attending: r.attending,
        guest_count: r.guests,
        menu: r.menu || null,
        note: r.note || null,
      })
    );
  },

  async listRsvps(weddingId) {
    const rows = ok(
      await supabase.from('rsvps').select('*').eq('wedding_id', weddingId).order('created_at', { ascending: false })
    );
    return rows.map((r) => ({ ...r, name: r.guest_name, guests: r.guest_count }));
  },

  async deleteRsvp(id) {
    ok(await supabase.from('rsvps').delete().eq('id', id));
  },

  // súkromné poznámky páru (nevidia ich hostia)
  async getNotes(weddingId) {
    const row = ok(await supabase.from('wedding_notes').select('items').eq('wedding_id', weddingId).maybeSingle());
    return Array.isArray(row?.items) ? row.items : [];
  },

  async saveNotes(weddingId, items) {
    ok(
      await supabase
        .from('wedding_notes')
        .upsert({ wedding_id: weddingId, items, updated_at: new Date().toISOString() }, { onConflict: 'wedding_id' })
    );
  },

  async uploadPhoto(file) {
    const user = await this.user();
    if (!user) throw new Error('Prihlásenie vypršalo. Prihláste sa znova.');
    const blob = await compress(file, 1800, 0.82);
    const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
    ok(await supabase.storage.from(PHOTO_BUCKET).upload(path, blob, { contentType: 'image/jpeg' }));
    return supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
  },
};
