-- Databáza pre svadobné stránky.
-- Spustite celý súbor v Supabase: SQL Editor > New query > vložiť > Run.

create table if not exists public.weddings (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  data jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  attending boolean not null,
  guests int not null default 1 check (guests between 0 and 20),
  menu text check (char_length(menu) <= 100),
  note text check (char_length(note) <= 1000),
  created_at timestamptz not null default now()
);
create index if not exists rsvps_wedding_idx on public.rsvps (wedding_id);

alter table public.weddings enable row level security;
alter table public.rsvps enable row level security;

-- svadobnú stránku si môže pozrieť ktokoľvek s odkazom
create policy "weddings public read" on public.weddings for select using (true);
-- upravovať môže iba majiteľ
create policy "weddings owner insert" on public.weddings for insert to authenticated with check (owner = auth.uid());
create policy "weddings owner update" on public.weddings for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
create policy "weddings owner delete" on public.weddings for delete to authenticated using (owner = auth.uid());

-- hostia môžu odpovedať, ale nevidia odpovede ostatných
create policy "rsvps guests insert" on public.rsvps for insert to anon, authenticated
  with check (exists (select 1 from public.weddings w where w.id = wedding_id));
-- odpovede vidí a maže iba majiteľ svadby
create policy "rsvps owner read" on public.rsvps for select to authenticated
  using (exists (select 1 from public.weddings w where w.id = wedding_id and w.owner = auth.uid()));
create policy "rsvps owner delete" on public.rsvps for delete to authenticated
  using (exists (select 1 from public.weddings w where w.id = wedding_id and w.owner = auth.uid()));

-- úložisko fotiek: verejne čitateľné, nahrávať môže iba prihlásený do svojho priečinka
insert into storage.buckets (id, name, public) values ('photos', 'photos', true) on conflict (id) do nothing;
create policy "photos owner upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "photos owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text);
