-- Assign administrators explicitly via SQL. A user can only check their own access.
create table public.crm_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.crm_admins enable row level security;
revoke all on public.crm_admins from public, anon, authenticated;
grant select on public.crm_admins to authenticated;
create policy own_admin_access on public.crm_admins for select to authenticated
  using (user_id = (select auth.uid()));

create policy admin_read_menu on public.menu_items for select to authenticated
  using (exists (select 1 from public.crm_admins));
create policy admin_read_categories on public.categories for select to authenticated
  using (exists (select 1 from public.crm_admins));

-- Use the caller's RLS policies. Both the storefront and the editor see the same shape.
create function public.read_menu() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select coalesce(jsonb_object_agg(section, entries), '{}'::jsonb)
  from (
    select m.section, jsonb_agg(jsonb_build_object(
      'id', m.id, 'slug', c.slug, 'visible', m.visible,
      'uk', coalesce(c.name_uk, m.name_uk), 'en', coalesce(c.name_en, m.name_en),
      'href', coalesce(m.href, '')
    ) order by m.position) as entries
    from public.menu_items m
    left join public.categories c on c.id = m.category_id
    group by m.section
  ) menu;
$$;
revoke all on function public.read_menu() from public, anon, authenticated;
grant execute on function public.read_menu() to anon, authenticated;

-- One section per transaction. Compare the previous snapshot under a lock so that
-- a stale tab cannot silently overwrite another administrator's changes.
create function public.save_menu_section(
  target public.menu_section, previous_entries jsonb, entries jsonb
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  item record;
  category uuid;
begin
  if not exists (select 1 from public.crm_admins where user_id = auth.uid()) then
    raise insufficient_privilege;
  end if;
  if target is null or jsonb_typeof(entries) is distinct from 'array' then
    raise invalid_parameter_value;
  end if;
  perform pg_advisory_xact_lock(40291, array_position(enum_range(null::public.menu_section), target));
  if coalesce(public.read_menu() -> target::text, '[]'::jsonb) is distinct from previous_entries then
    raise exception 'menu_conflict' using errcode = 'PT409';
  end if;

  delete from public.categories c using public.menu_items m
    where m.section = target and c.id = m.category_id
      and not exists (select from jsonb_array_elements(entries) e where (e->>'id')::uuid = m.id);
  delete from public.menu_items m where m.section = target
    and not exists (select from jsonb_array_elements(entries) e where (e->>'id')::uuid = m.id);

  set constraints public.menu_position deferred;
  for item in
    select (e->>'id')::uuid as id, e->>'uk' as uk, e->>'en' as en,
      nullif(e->>'href', '') as href, (e->>'visible')::boolean as visible, n as position
    from jsonb_array_elements(entries) with ordinality as rows(e, n)
  loop
    select category_id into category from public.menu_items
      where id = item.id and section = target;
    if found then
      if (item.href is null) <> (category is not null) then
        raise invalid_parameter_value;
      end if;
      if category is not null then
        update public.categories set name_uk = item.uk, name_en = item.en where id = category;
      end if;
      update public.menu_items set position = item.position, visible = item.visible,
        href = item.href, name_uk = case when category is null then item.uk end,
        name_en = case when category is null then item.en end
        where id = item.id and section = target;
    else
      if item.href is null then
        insert into public.categories (section, slug, name_uk, name_en)
          values (target, item.id::text, item.uk, item.en) returning id into category;
      end if;
      insert into public.menu_items (id, section, position, visible, category_id, href, name_uk, name_en)
        values (item.id, target, item.position, item.visible, category, item.href,
          case when category is null then item.uk end, case when category is null then item.en end);
    end if;
  end loop;
  return public.read_menu();
end;
$$;
revoke all on function public.save_menu_section(public.menu_section, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.save_menu_section(public.menu_section, jsonb, jsonb) to authenticated;
