create table public.language_packs (
  locale text primary key check (locale in ('uk', 'en')),
  messages jsonb not null check (jsonb_typeof(messages) = 'object'),
  updated_at timestamptz not null default now()
);

alter table public.language_packs enable row level security;

revoke all on public.language_packs from anon, authenticated;
grant select on public.language_packs to anon, authenticated;
grant insert, update on public.language_packs to authenticated;

create policy "Read public language packs"
  on public.language_packs for select
  to anon, authenticated
  using (true);

create policy "Administrators insert language packs"
  on public.language_packs for insert
  to authenticated
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'role' in ('owner', 'admin'));

create policy "Administrators update language packs"
  on public.language_packs for update
  to authenticated
  using ((select auth.jwt()) -> 'app_metadata' ->> 'role' in ('owner', 'admin'))
  with check ((select auth.jwt()) -> 'app_metadata' ->> 'role' in ('owner', 'admin'));
