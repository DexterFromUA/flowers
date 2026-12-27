begin;
lock table public.menu_items in share row exclusive mode;
alter table public.menu_items add column aliases text[] not null default '{}';

create function public.slugify_menu_name(value text) returns text
language plpgsql immutable set search_path='' as $$
declare result text:=lower(btrim(coalesce(value,''))); part record;
begin
  result:=replace(result,'зг','zgh');
  for part in select * from jsonb_each_text('{"є": "ye", "ї": "yi", "й": "y", "ю": "yu", "я": "ya"}'::jsonb) loop
    result:=regexp_replace(result,'(^|[^а-яіїєґ])'||part.key,'\1'||part.value,'g');
  end loop;
  for part in select * from jsonb_each_text('{"а": "a", "б": "b", "в": "v", "г": "h", "ґ": "g", "д": "d", "е": "e", "є": "ie", "ж": "zh", "з": "z", "и": "y", "і": "i", "ї": "i", "й": "i", "к": "k", "л": "l", "м": "m", "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u", "ф": "f", "х": "kh", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "shch", "ь": "", "ю": "iu", "я": "ia", "ё": "yo", "ы": "y", "э": "e", "ъ": ""}'::jsonb) loop
    result:=replace(result,part.key,part.value);
  end loop;
  result:=normalize(result,NFKD);
  result:=regexp_replace(result,'['||chr(768)||'-'||chr(879)||']','','g');
  result:=translate(result,chr(39)||chr(8217)||chr(700),'');
  result:=regexp_replace(result,'[^a-z0-9]+','-','g');
  return rtrim(left(btrim(result,'-'),80),'-');
end;
$$;

create function public.available_menu_slug(target public.menu_section,label_uk text,label_en text,ignored_id uuid)
returns text language plpgsql set search_path='' as $$
declare
  base text:=coalesce(nullif(public.slugify_menu_name(label_uk),''),nullif(public.slugify_menu_name(label_en),''),'menu-item');
  candidate text:=base;
  suffix text;
  n integer:=1;
begin
  perform pg_advisory_xact_lock(40291,array_position(enum_range(null::public.menu_section),target));
  while exists(select from public.menu_items where section=target and id<>ignored_id
    and (slug=candidate or candidate=any(aliases))) loop
    n:=n+1;
    suffix:='-'||n::text;
    candidate:=rtrim(left(base,80-length(suffix)),'-')||suffix;
  end loop;
  return candidate;
end;
$$;
revoke all on function public.available_menu_slug(public.menu_section,text,text,uuid) from public,anon,authenticated;

create function public.remember_menu_slug() returns trigger
language plpgsql set search_path='' as $$
begin
  if new.is_default then new.aliases:='{}'; return new; end if;
  perform pg_advisory_xact_lock(40291,array_position(enum_range(null::public.menu_section),new.section));
  if exists(select from public.menu_items m where m.section=new.section and m.id<>new.id
    and (m.slug=new.slug or new.slug=any(m.aliases))) then
    raise exception 'menu_slug_taken' using errcode='PT422';
  end if;
  if tg_op='UPDATE' then
    if new.slug is distinct from old.slug then
      new.aliases:=array(select distinct alias from unnest(old.aliases||array[old.slug]) alias
        where alias is not null and alias<>new.slug order by alias);
    else new.aliases:=old.aliases;
    end if;
  else new.aliases:='{}';
  end if;
  return new;
end;
$$;
create trigger remember_menu_slug before insert or update on public.menu_items
  for each row execute function public.remember_menu_slug();

do $$
declare item record;
begin
  for item in select * from public.menu_items where not is_default
    and slug ~ '^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$'
    order by section,position loop
    update public.menu_items set slug=public.available_menu_slug(item.section,item.name_uk,item.name_en,item.id)
      where id=item.id;
  end loop;
end;
$$;
create or replace function public.read_menu() returns jsonb
language sql stable security invoker set search_path='' as $$
  select coalesce(jsonb_object_agg(section,entries),'{}'::jsonb) from (
    select section,jsonb_agg(jsonb_build_object(
      'id',id,'slug',slug,'uk',name_uk,'en',name_en,'href',href,'visible',visible,'isDefault',is_default,'aliases',aliases
    ) order by position) as entries from public.menu_items group by section
  ) menu;
$$;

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
      values(item.id,target,item.position,item.visible,case when nullif(btrim(item.slug),'') is null then public.available_menu_slug(target,item.uk,item.en,item.id) else item.slug end,btrim(item.uk),btrim(item.en))
    on conflict(id) do update set position=excluded.position,visible=excluded.visible,slug=excluded.slug,
      name_uk=excluded.name_uk,name_en=excluded.name_en
      where menu_items.section=target and not menu_items.is_default;
    if not found then raise exception 'menu_default_protected' using errcode='PT422'; end if;
  end loop;
  return public.read_menu();
end;
$$;


commit;
