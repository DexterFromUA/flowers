begin;

create or replace function public.available_menu_slug(target public.menu_section,label_uk text,label_en text,ignored_id uuid)
returns text language plpgsql set search_path='' as $$
declare
  base text:=coalesce(nullif(public.slugify_menu_name(label_en),''),'menu-item');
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

commit;
