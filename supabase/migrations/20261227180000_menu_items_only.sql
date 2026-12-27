begin;
lock table public.menu_items,public.categories in share row exclusive mode;
set constraints public.menu_position deferred;
alter table public.menu_items drop constraint menu_item_target;
alter table public.menu_items drop constraint menu_items_href_check;
alter table public.menu_items add column slug text;
alter table public.menu_items add column is_default boolean not null default false;

update public.menu_items m set slug=c.slug,name_uk=c.name_uk,name_en=c.name_en
  from public.categories c where c.id=m.category_id;
update public.menu_items set slug=id::text where category_id is null;

with candidates as (
  select id,row_number() over(partition by section order by position,id) as n
  from public.menu_items where category_id is null and (
    (section='compositions' and href='/bouquets')
    or (section='gifts' and href='/bouquets?section=gifts')
    or (section='occasions' and href='/#occasions')
  )
)
update public.menu_items m set is_default=true,slug=null,visible=true
  from candidates c where m.id=c.id and c.n=1;

-- Preserve any categories that were never attached to a menu as hidden items.
insert into public.menu_items(section,position,visible,slug,name_uk,name_en)
  select c.section,
    coalesce((select max(m.position) from public.menu_items m where m.section=c.section),0)
      + row_number() over(partition by c.section order by c.id)::integer,
    false,c.slug,c.name_uk,c.name_en
  from public.categories c where not exists(select from public.menu_items m where m.category_id=c.id);

insert into public.menu_items(section,position,visible,is_default,slug,name_uk,name_en)
  select section,coalesce((select max(position) from public.menu_items where section=s.section),0)+1,
    true,true,null,uk,en
  from (values
    ('compositions'::public.menu_section,'Усі композиції','All arrangements'),
    ('gifts'::public.menu_section,'Усі подарунки','All gifts'),
    ('occasions'::public.menu_section,'Усі нагоди','All occasions')
  ) s(section,uk,en)
  where not exists(select from public.menu_items where section=s.section and is_default);

update public.menu_items set
  name_uk=case section when 'compositions' then 'Усі композиції' when 'gifts' then 'Усі подарунки' else 'Усі нагоди' end,
  name_en=case section when 'compositions' then 'All arrangements' when 'gifts' then 'All gifts' else 'All occasions' end
  where is_default;
with ordered as (
  select id,row_number() over(partition by section order by is_default desc,position,id)::integer as n
  from public.menu_items
)
update public.menu_items m set position=o.n from ordered o where m.id=o.id;

set constraints all immediate;
alter table public.menu_items drop constraint menu_category_section;
drop policy storefront_visible_categories on public.categories;
alter table public.menu_items drop column category_id;
alter table public.menu_items drop column href;
alter table public.menu_items alter column name_uk set not null;
alter table public.menu_items alter column name_en set not null;
alter table public.menu_items add constraint menu_slug unique(section,slug);
alter table public.menu_items add constraint menu_entry_kind check(
  (is_default and slug is null and position=1 and visible)
  or (not is_default and slug is not null and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and position>1)
);
create unique index menu_section_default on public.menu_items(section) where is_default;

create function public.menu_item_href(section public.menu_section,slug text,is_default boolean)
returns text language sql immutable set search_path='' as $$
  select case section
    when 'compositions' then '/bouquets'
    when 'gifts' then '/bouquets?section=gifts'
    else '/bouquets?section=occasions'
  end || case when is_default then '' else
    case when section='compositions' then '?item=' else '&item=' end || slug end;
$$;
alter table public.menu_items add column href text generated always as(public.menu_item_href(section,slug,is_default)) stored;

create or replace function public.read_menu() returns jsonb
language sql stable security invoker set search_path='' as $$
  select coalesce(jsonb_object_agg(section,entries),'{}'::jsonb) from (
    select section,jsonb_agg(jsonb_build_object(
      'id',id,'slug',slug,'uk',name_uk,'en',name_en,'href',href,'visible',visible,'isDefault',is_default
    ) order by position) as entries from public.menu_items group by section
  ) menu;
$$;

create function public.protect_default_menu_item() returns trigger
language plpgsql set search_path='' as $$
begin
  if old.is_default then
    if tg_op='DELETE' then raise exception 'menu_default_protected' using errcode='PT422'; end if;
    if row(new.id,new.section,new.position,new.visible,new.slug,new.name_uk,new.name_en,new.is_default)
      is distinct from row(old.id,old.section,old.position,old.visible,old.slug,old.name_uk,old.name_en,old.is_default) then
      raise exception 'menu_default_protected' using errcode='PT422';
    end if;
  elsif tg_op='UPDATE' and new.is_default then
    raise exception 'menu_default_protected' using errcode='PT422';
  end if;
  if tg_op='DELETE' then return old; end if;
  return new;
end;
$$;
create trigger protect_default_menu before update or delete on public.menu_items
  for each row execute function public.protect_default_menu_item();

create or replace function public.save_menu_section(target public.menu_section,previous_entries jsonb,entries jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  standard jsonb;
  item record;
begin
  if target is null or jsonb_typeof(entries) is distinct from 'array' then raise invalid_parameter_value; end if;
  perform pg_advisory_xact_lock(40291,array_position(enum_range(null::public.menu_section),target));
  if coalesce(public.read_menu()->target::text,'[]'::jsonb) is distinct from previous_entries then
    raise exception 'menu_conflict' using errcode='PT409';
  end if;
  standard:=public.read_menu()->target::text->0;
  if entries->0 is distinct from standard then raise exception 'menu_default_protected' using errcode='PT422'; end if;
  if (select count(*) from jsonb_array_elements(entries))<>(select count(distinct e->>'id') from jsonb_array_elements(entries) e) then
    raise invalid_parameter_value;
  end if;
  delete from public.menu_items m where m.section=target and not m.is_default
    and not exists(select from jsonb_array_elements(entries) e where (e->>'id')::uuid=m.id);
  set constraints public.menu_position deferred;
  for item in select (e->>'id')::uuid as id,e->>'uk' as uk,e->>'en' as en,
    e->>'slug' as slug,(e->>'visible')::boolean as visible,
    coalesce((e->>'isDefault')::boolean,false) as is_default,n::integer as position
    from jsonb_array_elements(entries) with ordinality as rows(e,n) where n>1
  loop
    if item.is_default then raise exception 'menu_default_protected' using errcode='PT422'; end if;
    insert into public.menu_items(id,section,position,visible,slug,name_uk,name_en)
      values(item.id,target,item.position,item.visible,coalesce(nullif(item.slug,''),item.id::text),btrim(item.uk),btrim(item.en))
    on conflict(id) do update set position=excluded.position,visible=excluded.visible,
      name_uk=excluded.name_uk,name_en=excluded.name_en
      where menu_items.section=target and not menu_items.is_default;
    if not found then raise exception 'menu_default_protected' using errcode='PT422'; end if;
  end loop;
  return public.read_menu();
end;
$$;

-- The category content has been copied into its corresponding menu items.
drop table public.categories;
commit;
