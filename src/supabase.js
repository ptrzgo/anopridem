import { createClient } from '@supabase/supabase-js';

// Publishable kľúč je určený pre prehliadač – bezpečnosť zabezpečujú RLS pravidlá v databáze.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://tgiigupvroxbodqsqwhx.supabase.co';
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_ly0gCLFhg6Q2IleVVzEnog_X1NsbCsg';

export const supabase = createClient(url, key);

export const PHOTO_BUCKET = 'wedding-photos';

export function photoUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//.test(path)) return path; // demo obrázky
  return supabase.storage.from(PHOTO_BUCKET).getPublicUrl(path).data.publicUrl;
}
