begin;

-- List/summary requests only need availability. Costing is reserved for the editor.
create function public.composition_variant_available(target uuid) returns integer
language sql stable set search_path='' as $$
  select coalesce(min(case when f.archived then 0 else f.available/r.quantity end),0)
    from public.composition_recipe r join public.flowers f on f.id=r.flower_id where r.variant_id=target;
$$;
revoke all on function public.composition_variant_available(uuid) from public,anon,authenticated;

create or replace function public.list_compositions(search text default '',status_filter text default 'all',menu_filter uuid default null,availability_filter text default 'all',page integer default 0)
returns jsonb language sql stable security definer set search_path='' as $$
  with entries as materialized (
    select c.*,coalesce((select max(public.composition_variant_available(v.id)) from public.composition_variants v where v.composition_id=c.id),0) as available,
      (select min(price) from public.composition_variants where composition_id=c.id) as min_price,
      (select max(price) from public.composition_variants where composition_id=c.id) as max_price
    from public.compositions c
  ), matching as (
    select * from entries c where (search='' or strpos(lower(c.name_uk||' '||c.name_en||' '||c.slug),lower(search))>0)
      and (status_filter='all' or c.status=status_filter)
      and (menu_filter is null or exists(select from public.composition_menu_items where composition_id=c.id and menu_item_id=menu_filter))
      and (availability_filter='all' or (availability_filter='available' and c.available>0) or (availability_filter='blocked' and c.available=0))
  )
  select jsonb_build_object('items',coalesce((select jsonb_agg(to_jsonb(p)) from (select * from matching order by sort_order,created_at desc,id limit 25 offset greatest(page,0)::bigint*25) p),'[]'),
    'total',(select count(*) from matching),'summary',jsonb_build_object('published',(select count(*) from entries where status='published'),
      'draft',(select count(*) from entries where status='draft'),'blocked',(select count(*) from entries where status='published' and available=0)));
$$;

create or replace function public.public_composition(target uuid) returns jsonb
language sql stable set search_path='' as $$
  select jsonb_build_object('id',c.id,'slug',c.slug,'aliases',c.aliases,'name_uk',c.name_uk,'name_en',c.name_en,
    'description_uk',c.description_uk,'description_en',c.description_en,'care_uk',c.care_uk,'care_en',c.care_en,'images',c.images,
    'variants',(select jsonb_agg(jsonb_build_object('id',v.id,'name_uk',v.name_uk,'name_en',v.name_en,'price',v.price,
      'available',public.composition_variant_available(v.id),'stem_count',(select coalesce(sum(r.quantity),0) from public.composition_recipe r where r.variant_id=v.id)) order by v.position)
      from public.composition_variants v where v.composition_id=c.id))
  from public.compositions c where c.id=target and c.status='published';
$$;

commit;
