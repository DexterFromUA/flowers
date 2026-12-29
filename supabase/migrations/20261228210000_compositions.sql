begin;

-- CRM writes remain available without an auth gate, matching stock/menu management.
-- Inventory is read here; publishing a recipe never reserves or consumes stems.
create table public.compositions (
  id uuid primary key,
  slug text not null unique check (length(slug) between 1 and 80 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  aliases text[] not null default '{}',
  name_uk text not null check (length(btrim(name_uk)) between 1 and 200),
  name_en text not null check (length(btrim(name_en)) between 1 and 200),
  description_uk text not null default '' check (length(description_uk)<=5000),
  description_en text not null default '' check (length(description_en)<=5000),
  care_uk text not null default '' check (length(care_uk)<=3000),
  care_en text not null default '' check (length(care_en)<=3000),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  featured boolean not null default false,
  sort_order integer not null default 0 check (sort_order between 0 and 1000000),
  images jsonb not null default '[]' check (jsonb_typeof(images)='array' and jsonb_array_length(images)<=12),
  duplicated_from uuid,
  version integer not null default 1,
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp()
);
create index compositions_listing on public.compositions(status,sort_order,created_at desc,id);
create table public.composition_variants (
  id uuid primary key,
  composition_id uuid not null references public.compositions(id) on delete cascade,
  name_uk text not null check (length(btrim(name_uk)) between 1 and 100),
  name_en text not null check (length(btrim(name_en)) between 1 and 100),
  price integer not null check (price between 0 and 1000000000),
  position integer not null check (position between 1 and 10),
  -- Packaging/vases/labour are estimates, not independent warehouse balances.
  extras jsonb not null default '[]' check (jsonb_typeof(extras)='array' and jsonb_array_length(extras)<=30),
  unique(composition_id,position) deferrable initially deferred
);
create table public.composition_recipe (
  variant_id uuid not null references public.composition_variants(id) on delete cascade,
  flower_id uuid not null references public.flowers(id),
  quantity integer not null check (quantity between 1 and 10000),
  primary key(variant_id,flower_id)
);
create index composition_recipe_flower on public.composition_recipe(flower_id);
create table public.composition_menu_items (
  composition_id uuid not null references public.compositions(id) on delete cascade,
  menu_item_id uuid not null references public.menu_items(id) on delete cascade,
  primary key(composition_id,menu_item_id)
);
create index composition_menu_reverse on public.composition_menu_items(menu_item_id,composition_id);
create table public.composition_history (
  id bigint generated always as identity primary key,
  composition_id uuid not null references public.compositions(id) on delete cascade,
  request_id uuid not null unique,
  payload jsonb not null,
  kind text not null check(kind in ('created','updated','published','unpublished','archived','restored','duplicated')),
  changed_fields text[] not null,
  snapshot jsonb not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default clock_timestamp()
);
create index composition_history_paging on public.composition_history(composition_id,id desc);

alter table public.compositions enable row level security;
alter table public.composition_variants enable row level security;
alter table public.composition_recipe enable row level security;
alter table public.composition_menu_items enable row level security;
alter table public.composition_history enable row level security;
revoke all on public.compositions,public.composition_variants,public.composition_recipe,public.composition_menu_items,public.composition_history from public,anon,authenticated;

create function public.composition_document(target uuid) returns jsonb
language sql stable set search_path='' as $$
  select to_jsonb(c)||jsonb_build_object(
    'menu_ids',coalesce((select jsonb_agg(menu_item_id order by menu_item_id) from public.composition_menu_items where composition_id=c.id),'[]'),
    'variants',coalesce((select jsonb_agg(to_jsonb(v)||jsonb_build_object('recipe',coalesce((
      select jsonb_agg(jsonb_build_object('flower_id',flower_id,'quantity',quantity) order by flower_id)
      from public.composition_recipe where variant_id=v.id),'[]')) order by v.position)
      from public.composition_variants v where composition_id=c.id),'[]'))
  from public.compositions c where c.id=target;
$$;

create function public.estimate_composition_recipe(recipe jsonb,extras jsonb) returns jsonb
language sql stable set search_path='' as $$
  with lines as (
    select r.flower_id,r.quantity,f.name_uk,f.name_en,f.archived,
      case when f.archived then 0 else f.available end as available,
      coalesce((select sum(take) from (
        select least(greatest(r.quantity-coalesce(sum(b.quantity-b.reserved) over (order by b.received_date,b.sequence rows between unbounded preceding and 1 preceding),0),0),b.quantity-b.reserved) as take,b.unit_cost
        from public.stock_batches b where b.flower_id=f.id and b.quantity>b.reserved
      ) batches),0) as covered,
      (select sum(take*unit_cost) from (
        select least(greatest(r.quantity-coalesce(sum(b.quantity-b.reserved) over (order by b.received_date,b.sequence rows between unbounded preceding and 1 preceding),0),0),b.quantity-b.reserved) as take,b.unit_cost
        from public.stock_batches b where b.flower_id=f.id and b.quantity>b.reserved
      ) batches where take>0) as known_cost,
      coalesce((select bool_or(unit_cost is null and take>0) from (
        select least(greatest(r.quantity-coalesce(sum(b.quantity-b.reserved) over (order by b.received_date,b.sequence rows between unbounded preceding and 1 preceding),0),0),b.quantity-b.reserved) as take,b.unit_cost
        from public.stock_batches b where b.flower_id=f.id and b.quantity>b.reserved
      ) batches),false) as unknown_cost
    from (select (r->>'flower_id')::uuid as flower_id,(r->>'quantity')::integer as quantity from jsonb_array_elements(recipe) r) r
    join public.flowers f on f.id=r.flower_id
  ), extra as (
    select coalesce(sum((e->>'quantity')::integer*(e->>'unit_cost')::bigint),0) as cost,
      coalesce(bool_or(e->>'unit_cost' is null),false) as unknown_cost
    from jsonb_array_elements(extras) e
  )
  select jsonb_build_object(
    'available',coalesce(min(available/quantity),0),
    'stem_count',coalesce(sum(quantity),0),
    'estimated_cost',case when count(*)=0 or bool_or(archived or covered<quantity or unknown_cost) or (select unknown_cost from extra)
      then null else coalesce(sum(known_cost),0)+(select cost from extra) end,
    'components',coalesce(jsonb_agg(jsonb_build_object('flower_id',flower_id,'name_uk',name_uk,'name_en',name_en,
      'required',quantity,'available',available,'archived',archived,'limiting',available/quantity=(select min(available/quantity) from lines),
      'unknown_cost',unknown_cost or covered<quantity) order by name_uk),'[]')
  ) from lines;
$$;

create function public.composition_variant_estimate(target uuid) returns jsonb
language sql stable set search_path='' as $$
  select public.estimate_composition_recipe(coalesce((select jsonb_agg(jsonb_build_object('flower_id',r.flower_id,'quantity',r.quantity)) from public.composition_recipe r where r.variant_id=v.id),'[]'),v.extras)
  from public.composition_variants v where v.id=target;
$$;

create function public.preview_composition_recipe(recipe jsonb,extras jsonb) returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
  if jsonb_typeof(recipe) is distinct from 'array' or jsonb_array_length(recipe)>100
    or jsonb_typeof(extras) is distinct from 'array' or jsonb_array_length(extras)>30
    or exists(select from jsonb_array_elements(recipe) r where (r->>'quantity') is null or (r->>'quantity')::integer not between 1 and 10000)
    or exists(select from jsonb_array_elements(recipe) r left join public.flowers f on f.id=(r->>'flower_id')::uuid where f.id is null)
    or (select count(*)<>count(distinct r->>'flower_id') from jsonb_array_elements(recipe) r)
    or exists(select from jsonb_array_elements(extras) e where (e->>'quantity') is null or (e->>'quantity')::integer not between 1 and 10000
      or (e->>'unit_cost')::bigint not between 0 and 1000000000) then raise invalid_parameter_value; end if;
  return public.estimate_composition_recipe(recipe,extras);
end;
$$;

create function public.read_composition(target uuid) returns jsonb
language sql stable security definer set search_path='' as $$
  select public.composition_document(target)||jsonb_build_object('variants',coalesce((
    select jsonb_agg(to_jsonb(v)||jsonb_build_object('recipe',coalesce((select jsonb_agg(jsonb_build_object('flower_id',r.flower_id,'quantity',r.quantity) order by r.flower_id) from public.composition_recipe r where r.variant_id=v.id),'[]'),
      'estimate',public.composition_variant_estimate(v.id)) order by v.position)
    from public.composition_variants v where v.composition_id=target),'[]'));
$$;

create function public.save_composition(target uuid,expected_version integer,details jsonb,request_id uuid)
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
    where i.id is null or i.is_default or i.section='gifts') then raise exception 'composition_menu_invalid' using errcode='PT422'; end if;
  if details->>'status'='published' and (jsonb_array_length(details->'images')=0 or nullif(btrim(details->>'description_uk'),'') is null or nullif(btrim(details->>'description_en'),'') is null) then
    raise exception 'composition_publish_incomplete' using errcode='PT422';
  end if;
  insert into public.compositions(id,slug,name_uk,name_en,description_uk,description_en,care_uk,care_en,status,featured,sort_order,images,duplicated_from)
    values(target,next_slug,btrim(details->>'name_uk'),btrim(details->>'name_en'),coalesce(details->>'description_uk',''),coalesce(details->>'description_en',''),
      coalesce(details->>'care_uk',''),coalesce(details->>'care_en',''),details->>'status',(details->>'featured')::boolean,(details->>'sort_order')::integer,details->'images',(details->>'duplicated_from')::uuid)
    on conflict(id) do update set slug=excluded.slug,
      aliases=case when compositions.slug<>excluded.slug then array(select distinct a from unnest(compositions.aliases||array[compositions.slug]) a where a<>excluded.slug order by a) else compositions.aliases end,
      name_uk=excluded.name_uk,name_en=excluded.name_en,description_uk=excluded.description_uk,description_en=excluded.description_en,
      care_uk=excluded.care_uk,care_en=excluded.care_en,status=excluded.status,featured=excluded.featured,sort_order=excluded.sort_order,images=excluded.images,
      version=compositions.version+1,updated_at=clock_timestamp();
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

create function public.list_compositions(search text default '',status_filter text default 'all',menu_filter uuid default null,availability_filter text default 'all',page integer default 0)
returns jsonb language sql stable security definer set search_path='' as $$
  with entries as (
    select c.*,coalesce((select max((public.composition_variant_estimate(v.id)->>'available')::integer) from public.composition_variants v where v.composition_id=c.id),0) as available,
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

create function public.read_composition_history(target uuid,before_id bigint default null) returns jsonb
language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(to_jsonb(h) order by id desc),'[]') from (
    select id,kind,changed_fields,snapshot,created_at,created_by from public.composition_history
    where composition_id=target and (before_id is null or id<before_id) order by id desc limit 26
  ) h;
$$;

create function public.public_composition(target uuid) returns jsonb
language sql stable set search_path='' as $$
  select jsonb_build_object('id',c.id,'slug',c.slug,'aliases',c.aliases,'name_uk',c.name_uk,'name_en',c.name_en,
    'description_uk',c.description_uk,'description_en',c.description_en,'care_uk',c.care_uk,'care_en',c.care_en,'images',c.images,
    'variants',(select jsonb_agg(jsonb_build_object('id',v.id,'name_uk',v.name_uk,'name_en',v.name_en,'price',v.price,
      'available',e->'available','stem_count',e->'stem_count') order by v.position)
      from public.composition_variants v cross join lateral (select public.composition_variant_estimate(v.id) as e) calc where v.composition_id=c.id))
  from public.compositions c where c.id=target and c.status='published';
$$;
create function public.read_published_composition(address text) returns jsonb
language sql stable security definer set search_path='' as $$
  select public.public_composition(c.id) from public.compositions c where c.status='published' and (c.slug=address or address=any(c.aliases) or c.id::text=address) limit 1;
$$;
create function public.read_published_compositions(menu_filter uuid default null,featured_only boolean default false,page integer default 0,page_size integer default 24)
returns jsonb language sql stable security definer set search_path='' as $$
  with matching as (
    select c.id,c.sort_order,c.created_at from public.compositions c where c.status='published' and (not featured_only or c.featured)
      and (menu_filter is null or exists(select from public.composition_menu_items cm join public.menu_items m on m.id=cm.menu_item_id where cm.composition_id=c.id and cm.menu_item_id=menu_filter and m.visible))
  )
  select jsonb_build_object('total',(select count(*) from matching),'items',coalesce((select jsonb_agg(public.public_composition(p.id) order by p.sort_order,p.created_at desc,p.id) from (
    select * from matching order by sort_order,created_at desc,id limit least(greatest(page_size,1),48) offset greatest(page,0)::bigint*least(greatest(page_size,1),48)
  ) p),'[]'));
$$;

revoke all on function public.estimate_composition_recipe(jsonb,jsonb),public.preview_composition_recipe(jsonb,jsonb),public.composition_document(uuid),public.composition_variant_estimate(uuid),public.public_composition(uuid),
  public.read_composition(uuid),public.save_composition(uuid,integer,jsonb,uuid),public.list_compositions(text,text,uuid,text,integer),
  public.read_composition_history(uuid,bigint),public.read_published_composition(text),public.read_published_compositions(uuid,boolean,integer,integer) from public,anon,authenticated;
grant execute on function public.preview_composition_recipe(jsonb,jsonb),public.read_composition(uuid),public.save_composition(uuid,integer,jsonb,uuid),public.list_compositions(text,text,uuid,text,integer),
  public.read_composition_history(uuid,bigint),public.read_published_composition(text),public.read_published_compositions(uuid,boolean,integer,integer) to anon,authenticated;

commit;
