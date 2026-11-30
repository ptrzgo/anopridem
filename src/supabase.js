import { createClient } from '@supabase/supabase-js';

// Publishable kľúč je určený pre prehliadač – bezpečnosť zabezpečujú RLS pravidlá v databáze.
const url = import.meta.env.VITE_SUPABASE_URL || 'https://tgiigupvroxbodqsqwhx.supabase.co';
const key =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_ly0gCLFhg6Q2IleVVzEnog_X1NsbCsg';

export const supabase = createClient(url, key);
export const PHOTO_BUCKET = 'wedding-photos';
