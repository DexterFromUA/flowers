-- Storefront content only. The four top-level labels and generator stay in next-intl.
create type public.menu_section as enum ('compositions', 'gifts', 'occasions');

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  section public.menu_section not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_uk text not null check (name_uk ~ '[^[:space:]]'),
  name_en text not null check (name_en ~ '[^[:space:]]'),
  unique (section, id)
);

-- A dropdown item references one category or points directly to a storefront page.
-- Category labels live only on the category, so renaming it also updates the menu.
create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  section public.menu_section not null,
  position integer not null check (position > 0),
  visible boolean not null default true,
  category_id uuid unique,
  href text check (href in ('/', '/bouquets', '/bouquet-builder', '/#occasions')),
  name_uk text check (name_uk ~ '[^[:space:]]'),
  name_en text check (name_en ~ '[^[:space:]]'),
  constraint menu_category_section foreign key (section, category_id)
    references public.categories (section, id) on delete cascade,
  constraint menu_item_target check (
    (category_id is not null and href is null and name_uk is null and name_en is null)
    or
    (category_id is null and href is not null and name_uk is not null and name_en is not null)
  ),
  constraint menu_position unique (section, position) deferrable initially immediate
);

alter table public.categories enable row level security;
alter table public.menu_items enable row level security;

revoke all on table public.categories, public.menu_items from public, anon, authenticated;
grant select on table public.categories, public.menu_items to anon, authenticated;
grant select, insert, update, delete on table public.categories, public.menu_items to service_role;

create policy storefront_visible_menu on public.menu_items
  for select to anon, authenticated using (visible);

create policy storefront_visible_categories on public.categories
  for select to anon, authenticated using (
    exists (
      select 1 from public.menu_items as item
      where item.category_id = categories.id and item.visible
    )
  );
