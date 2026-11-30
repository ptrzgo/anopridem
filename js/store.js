// Ukladanie dát. Dva režimy s rovnakým rozhraním:
//  - local:    všetko v prehliadači (localStorage), na vyskúšanie bez servera
//  - supabase: prihlásenie e-mailom, databáza a fotky na Supabase (zapne sa v config.js)
window.SV = window.SV || {};
(function () {
  const C = window.SV_CONFIG || {};
  const useSupabase = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY);
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

  async function compress(file, max, quality) {
    if (!file.type.startsWith('image/')) throw new Error('Vyberte, prosím, obrázok.');
    const url = URL.createObjectURL(file);
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Obrázok sa nepodarilo načítať.')); i.src = url; });
    const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    return new Promise(res => c.toBlob(res, 'image/jpeg', quality));
  }
  const toDataUrl = b => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); });

  /* ---------- lokálny režim ---------- */
  const L = {
    mode: 'local',
    _r(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
    _w(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { throw new Error('Pamäť prehliadača je plná. Zmenšite počet fotiek. Po napojení Supabase tento limit nebude.'); } },
    async session() { return this._r('sv_session', null); },
    async login({ password }) {
      if (password !== (C.DEMO_PASSWORD || 'demo')) throw new Error('Nesprávne heslo.');
      this._w('sv_session', { user: { id: 'local' } }); return { ok: true };
    },
    async logout() { localStorage.removeItem('sv_session'); },
    async loadMine() { return Object.values(this._r('sv_weddings', {}))[0] || null; },
    async save({ id, slug, data }) {
      const ws = this._r('sv_weddings', {});
      if (ws[slug] && ws[slug].id !== id) throw new Error('Táto adresa je už obsadená. Zvoľte inú.');
      for (const k in ws) if (ws[k].id === id) delete ws[k];
      id = id || uid(); ws[slug] = { id, slug, data };
      this._w('sv_weddings', ws); return { id, slug };
    },
    async getPublic(slug) {
      const ws = this._r('sv_weddings', {});
      if (slug) return ws[slug] || null;
      return Object.values(ws)[0] || { id: 'demo', slug: '', data: SV.defaults() };
    },
    async addRsvp(wid, r) {
      if (wid === 'demo') return;
      const all = this._r('sv_rsvps', {}); (all[wid] = all[wid] || []).push({ ...r, id: uid(), created_at: new Date().toISOString() });
      this._w('sv_rsvps', all);
    },
    async listRsvps(wid) { return (this._r('sv_rsvps', {})[wid] || []).slice().reverse(); },
    async deleteRsvp(wid, id) { const all = this._r('sv_rsvps', {}); all[wid] = (all[wid] || []).filter(r => r.id !== id); this._w('sv_rsvps', all); },
    async uploadPhoto(file) { return toDataUrl(await compress(file, 1200, .72)); }
  };

  /* ---------- Supabase ---------- */
  let client = null;
  const loadLib = () => new Promise((res, rej) => {
    if (window.supabase) return res();
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
    s.onload = res; s.onerror = () => rej(new Error('Knižnicu Supabase sa nepodarilo načítať. Skontrolujte pripojenie.'));
    document.head.appendChild(s);
  });
  const sb = async () => { if (!client) { await loadLib(); client = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY); } return client; };
  const ok = ({ data, error }) => { if (error) throw new Error(error.message); return data; };

  const S = {
    mode: 'supabase',
    async session() { const c = await sb(); const { data } = await c.auth.getSession(); return data.session; },
    async login({ email }) {
      const c = await sb();
      ok(await c.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } }));
      return { sent: true };
    },
    async logout() { const c = await sb(); await c.auth.signOut(); },
    async loadMine() {
      const c = await sb(); const { data: { user } } = await c.auth.getUser(); if (!user) return null;
      const rows = ok(await c.from('weddings').select('id,slug,data').eq('owner', user.id).limit(1));
      return rows[0] || null;
    },
    async save({ id, slug, data }) {
      const c = await sb();
      const q = id
        ? c.from('weddings').update({ slug, data, updated_at: new Date().toISOString() }).eq('id', id).select('id,slug').single()
        : c.from('weddings').insert({ slug, data }).select('id,slug').single();
      const { data: row, error } = await q;
      if (error) throw new Error(error.code === '23505' ? 'Táto adresa je už obsadená. Zvoľte inú.' : error.message);
      return row;
    },
    async getPublic(slug) {
      if (!slug) return { id: 'demo', slug: '', data: SV.defaults() };
      const c = await sb(); const rows = ok(await c.from('weddings').select('id,slug,data').eq('slug', slug).limit(1));
      return rows[0] || null;
    },
    async addRsvp(wid, r) {
      if (wid === 'demo') return;
      const c = await sb();
      ok(await c.from('rsvps').insert({ wedding_id: wid, name: r.name, attending: r.attending, guests: r.guests, menu: r.menu, note: r.note }));
    },
    async listRsvps(wid) { const c = await sb(); return ok(await c.from('rsvps').select('*').eq('wedding_id', wid).order('created_at', { ascending: false })); },
    async deleteRsvp(wid, id) { const c = await sb(); ok(await c.from('rsvps').delete().eq('id', id)); },
    async uploadPhoto(file) {
      const c = await sb(); const { data: { user } } = await c.auth.getUser();
      const blob = await compress(file, 1800, .82);
      const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
      ok(await c.storage.from('photos').upload(path, blob, { contentType: 'image/jpeg' }));
      return c.storage.from('photos').getPublicUrl(path).data.publicUrl;
    }
  };

  SV.store = useSupabase ? S : L;
})();
