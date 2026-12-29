begin;
alter table public.flowers drop constraint flowers_kind_check;
alter table public.flowers add constraint flowers_kind_check check(kind in ('flower','foliage','dried','sweet','gift','material'));
alter table public.compositions add column product_type text not null default 'fresh' check(product_type in ('fresh','sweet','vase','dried','gift'));
create or replace function public.save_composition(target uuid,expected_version integer,details jsonb,request_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  prior public.compositions;
  old_doc jsonb;
  doc jsonb;
  entry jsonb;
  item jsonb;
  previous_request public.composition_history;
  next_slug text;
  base text;
  suffix text;
  n integer:=1;
  pos integer:=0;
  event text;
  changed text[];
begin
  if target is null or request_id is null or jsonb_typeof(details) is distinct from 'object' then raise invalid_parameter_value; end if;
  perform pg_advisory_xact_lock(40292,1);
  select * into previous_request from public.composition_history h where h.request_id=save_composition.request_id;
  if found then
    if previous_request.composition_id<>target or previous_request.payload is distinct from details then raise exception 'composition_conflict' using errcode='PT409'; end if;
    return public.read_composition(target);
  end if;
  select * into prior from public.compositions where id=target for update;
  if (found and prior.version is distinct from expected_version) or (not found and expected_version is not null) then
    raise exception 'composition_conflict' using errcode='PT409';
  end if;
  old_doc:=public.composition_document(target);
  next_slug:=nullif(btrim(details->>'slug'),'');
  if next_slug is null then
    base:=coalesce(nullif(public.slugify_menu_name(details->>'name_en'),''),'composition');
    next_slug:=base;
    while exists(select from public.compositions c where c.id<>target and (c.slug=next_slug or next_slug=any(c.aliases))) loop
      n:=n+1; suffix:='-'||n::text; next_slug:=rtrim(left(base,80-length(suffix)),'-')||suffix;
    end loop;
  elsif exists(select from public.compositions c where c.id<>target and (c.slug=next_slug or next_slug=any(c.aliases))) then
    raise exception 'composition_slug_taken' using errcode='PT422';
  end if;
  if next_slug in ('blush','sage','dried','garden','ivory','terracotta') then raise exception 'composition_slug_taken' using errcode='PT422'; end if;
  if jsonb_typeof(details->'variants') is distinct from 'array' or jsonb_array_length(details->'variants') not between 1 and 10
    or jsonb_typeof(details->'images') is distinct from 'array' or jsonb_array_length(details->'images')>12
    or jsonb_typeof(details->'menu_ids') is distinct from 'array' then raise invalid_parameter_value; end if;
  for item in select * from jsonb_array_elements(details->'images') loop
    if item->>'url' is null or item->>'url' !~ '^https://[^ /]+' or length(item->>'url')>2000
      or length(coalesce(item->>'alt_uk',''))>200 or length(coalesce(item->>'alt_en',''))>200 then raise invalid_parameter_value; end if;
  end loop;
  if (select count(*)<>count(distinct e->>'id') from jsonb_array_elements(details->'variants') e) then raise invalid_parameter_value; end if;
  if exists(select from jsonb_array_elements(details->'variants') e join public.composition_variants v on v.id=(e->>'id')::uuid where v.composition_id<>target) then raise invalid_parameter_value; end if;
  if exists(select from jsonb_array_elements_text(details->'menu_ids') m left join public.menu_items i on i.id=m::uuid
    where i.id is null or i.is_default) then raise exception 'composition_menu_invalid' using errcode='PT422'; end if;
  if details->>'status'='published' and (jsonb_array_length(details->'images')=0 or nullif(btrim(details->>'description_uk'),'') is null or nullif(btrim(details->>'description_en'),'') is null) then
    raise exception 'composition_publish_incomplete' using errcode='PT422';
  end if;
  insert into public.compositions(id,slug,name_uk,name_en,description_uk,description_en,care_uk,care_en,status,featured,sort_order,images,duplicated_from,product_type)
    values(target,next_slug,btrim(details->>'name_uk'),btrim(details->>'name_en'),coalesce(details->>'description_uk',''),coalesce(details->>'description_en',''),
      coalesce(details->>'care_uk',''),coalesce(details->>'care_en',''),details->>'status',(details->>'featured')::boolean,(details->>'sort_order')::integer,details->'images',(details->>'duplicated_from')::uuid,coalesce(details->>'product_type',prior.product_type,'fresh'))
    on conflict(id) do update set slug=excluded.slug,
      aliases=case when compositions.slug<>excluded.slug then array(select distinct a from unnest(compositions.aliases||array[compositions.slug]) a where a<>excluded.slug order by a) else compositions.aliases end,
      name_uk=excluded.name_uk,name_en=excluded.name_en,description_uk=excluded.description_uk,description_en=excluded.description_en,
      care_uk=excluded.care_uk,care_en=excluded.care_en,status=excluded.status,featured=excluded.featured,sort_order=excluded.sort_order,images=excluded.images,
      product_type=excluded.product_type,version=compositions.version+1,updated_at=clock_timestamp();
  for entry in select * from jsonb_array_elements(details->'variants') loop
    pos:=pos+1;
    if jsonb_typeof(entry->'recipe') is distinct from 'array' or jsonb_array_length(entry->'recipe')>100
      or jsonb_typeof(entry->'extras') is distinct from 'array' or jsonb_array_length(entry->'extras')>30 then raise invalid_parameter_value; end if;
    if details->>'status'='published' and (jsonb_array_length(entry->'recipe')=0 or (entry->>'price')::integer<=0) then
      raise exception 'composition_publish_incomplete' using errcode='PT422';
    end if;
    for item in select * from jsonb_array_elements(entry->'extras') loop
      if length(btrim(coalesce(item->>'name_uk',''))) not between 1 and 200 or length(btrim(coalesce(item->>'name_en',''))) not between 1 and 200
        or (item->>'quantity') is null or (item->>'quantity')::integer not between 1 and 10000
        or (item->>'unit_cost')::bigint not between 0 and 1000000000 then raise invalid_parameter_value; end if;
    end loop;
    insert into public.composition_variants(id,composition_id,name_uk,name_en,price,position,extras)
      values((entry->>'id')::uuid,target,btrim(entry->>'name_uk'),btrim(entry->>'name_en'),(entry->>'price')::integer,pos,entry->'extras')
      on conflict(id) do update set name_uk=excluded.name_uk,name_en=excluded.name_en,price=excluded.price,position=excluded.position,extras=excluded.extras;
    delete from public.composition_recipe where variant_id=(entry->>'id')::uuid;
    insert into public.composition_recipe(variant_id,flower_id,quantity)
      select (entry->>'id')::uuid,(r->>'flower_id')::uuid,(r->>'quantity')::integer from jsonb_array_elements(entry->'recipe') r;
  end loop;
  delete from public.composition_variants v where v.composition_id=target and not exists(select from jsonb_array_elements(details->'variants') e where (e->>'id')::uuid=v.id);
  delete from public.composition_menu_items where composition_id=target;
  insert into public.composition_menu_items select target,m::uuid from jsonb_array_elements_text(details->'menu_ids') m;
  doc:=public.composition_document(target);
  select array_agg(key order by key) into changed from jsonb_each(doc) where key not in ('version','created_at','updated_at') and value is distinct from old_doc->key;
  event:=case when prior.id is null then case when details->>'duplicated_from' is not null then 'duplicated' else 'created' end
    when prior.status<>details->>'status' then case details->>'status' when 'archived' then 'archived' when 'published' then 'published' else case when prior.status='archived' then 'restored' else 'unpublished' end end else 'updated' end;
  insert into public.composition_history(composition_id,request_id,payload,kind,changed_fields,snapshot,created_by)
    values(target,request_id,details,event,coalesce(changed,'{}'),doc,auth.uid());
  return public.read_composition(target);
end;
$$;

create or replace function public.public_composition(target uuid) returns jsonb
language sql stable set search_path='' as $$
  select jsonb_build_object('id',c.id,'slug',c.slug,'aliases',c.aliases,'name_uk',c.name_uk,'name_en',c.name_en,'product_type',c.product_type,
    'description_uk',c.description_uk,'description_en',c.description_en,'care_uk',c.care_uk,'care_en',c.care_en,'images',c.images,
    'variants',(select jsonb_agg(jsonb_build_object('id',v.id,'name_uk',v.name_uk,'name_en',v.name_en,'price',v.price,
      'available',public.composition_variant_available(v.id),'stem_count',(select coalesce(sum(r.quantity),0) from public.composition_recipe r where r.variant_id=v.id)) order by v.position)
      from public.composition_variants v where v.composition_id=c.id))
  from public.compositions c where c.id=target and c.status='published';
$$;

create or replace function public.read_published_compositions(menu_filter uuid default null,featured_only boolean default false,page integer default 0,page_size integer default 24)
returns jsonb language sql stable security definer set search_path='' as $$
  with matching as (
    select c.id,c.sort_order,c.created_at from public.compositions c where c.status='published' and (not featured_only or c.featured)
      and (menu_filter is null or exists(
        select from public.composition_menu_items cm join public.menu_items m on m.id=cm.menu_item_id
        join public.menu_items chosen on chosen.id=menu_filter
        where cm.composition_id=c.id and m.visible and chosen.visible
          and (m.id=chosen.id or (chosen.is_default and chosen.section in ('gifts','occasions') and m.section=chosen.section))
      ))
  )
  select jsonb_build_object('total',(select count(*) from matching),'items',coalesce((select jsonb_agg(public.public_composition(p.id) order by p.sort_order,p.created_at desc,p.id) from (
    select * from matching order by sort_order,created_at desc,id limit least(greatest(page_size,1),48) offset greatest(page,0)::bigint*least(greatest(page_size,1),48)
  ) p),'[]'));
$$;


commit;
