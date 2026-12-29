begin;

-- Verification fixtures exist only inside this transaction; existing stock is untouched.
do $$
declare
  candy uuid:=gen_random_uuid();
  candy_composition uuid:=gen_random_uuid();
  gift_menu uuid:=gen_random_uuid();
  f uuid:=gen_random_uuid();
  other uuid:=gen_random_uuid();
  c uuid:=gen_random_uuid();
  v uuid:=gen_random_uuid();
  copied uuid:=gen_random_uuid();
  copied_variant uuid:=gen_random_uuid();
  menu_id uuid:=gen_random_uuid();
  occasion uuid:=gen_random_uuid();
  all_occasions uuid;
  request uuid:=gen_random_uuid();
  doc jsonb;
  saved jsonb;
  result jsonb;
  est jsonb;
  version integer;
  before_stock jsonb;
  baseline integer;
begin
  insert into public.flowers(id,name_uk,name_en,kind,quantity,reserved) values(f,'Тестова троянда','Verification rose','flower',10,2), (other,'Тестова зелень','Verification foliage','foliage',8,0);
  insert into public.stock_batches(flower_id,received_date,initial_quantity,quantity,reserved,unit_cost)
    values(f,'2026-01-01',4,4,2,100),(f,'2026-01-02',6,6,0,200),(other,'2026-01-01',8,8,0,50);
  insert into public.menu_items(id,section,position,visible,slug,name_uk,name_en)
    select menu_id,'compositions',coalesce(max(position),0)+1,true,'composition-verification-'||menu_id,'Перевірка','Verification' from public.menu_items where section='compositions';
  insert into public.menu_items(id,section,position,visible,slug,name_uk,name_en)
    select occasion,'occasions',coalesce(max(position),0)+1,true,'occasion-verification-'||occasion,'Тестова нагода','Verification occasion' from public.menu_items where section='occasions';
  select id into all_occasions from public.menu_items where section='occasions' and is_default;
  insert into public.flowers(id,name_uk,name_en,kind,quantity) values(candy,'Цукерки','Sweets','sweet',10);
  insert into public.stock_batches(flower_id,received_date,initial_quantity,quantity,unit_cost) values(candy,'2026-01-01',10,10,200);
  insert into public.menu_items(id,section,position,visible,slug,name_uk,name_en)
    select gift_menu,'gifts',coalesce(max(position),0)+1,true,'sweet-verification-'||gift_menu,'Солодкі подарунки','Sweet gifts' from public.menu_items where section='gifts';
  select coalesce(jsonb_agg(to_jsonb(b) order by b.sequence),'[]') into before_stock from public.stock_batches b;
  select count(*) into baseline from public.compositions;
  doc:=jsonb_build_object('name_uk','Весняна композиція','name_en','Spring verification '||c,'slug','',
    'description_uk','Опис композиції','description_en','Composition description','care_uk','Догляд','care_en','Care',
    'status','draft','featured',true,'sort_order',0,'images','[]'::jsonb,'menu_ids',jsonb_build_array(menu_id,occasion),
    'duplicated_from',null,'variants',jsonb_build_array(jsonb_build_object('id',v,'name_uk','Стандартна','name_en','Standard',
      'price',2000,'recipe',jsonb_build_array(jsonb_build_object('flower_id',f,'quantity',3),jsonb_build_object('flower_id',other,'quantity',2)),
      'extras',jsonb_build_array(jsonb_build_object('name_uk','Упаковка','name_en','Wrapping','quantity',1,'unit_cost',100)))));

  -- Exercise the same unauthenticated CRM RPC permissions used by the application.
  set local role anon;
  saved:=public.save_composition(c,null,doc,request);
  assert saved->>'slug'='spring-verification-'||c::text, 'Slug must use English';
  assert saved->>'version'='1';
  est:=saved->'variants'->0->'estimate';
  assert (est->>'available')::integer=2, 'Shared free stock must exclude reservations';
  assert (est->>'estimated_cost')::integer=600, 'FIFO must take 2x100 + 1x200 + 2x50 + wrapping100';
  assert (est->>'stem_count')::integer=5;
  assert public.read_published_composition(saved->>'slug') is null, 'Draft exposed publicly';
  result:=public.save_composition(c,null,doc,request);
  assert result->>'version'='1', 'Retry duplicated a write';
  begin
    perform public.save_composition(c,99,doc,gen_random_uuid());
    raise exception 'Expected conflict';
  exception when sqlstate 'PT409' then null; end;
  begin
    perform public.save_composition(c,1,jsonb_set(doc,'{status}','"published"'),gen_random_uuid());
    raise exception 'Expected missing photo failure';
  exception when sqlstate 'PT422' then null; end;
  doc:=doc||jsonb_build_object('slug',saved->>'slug','status','published','images',jsonb_build_array(jsonb_build_object('url','https://verification.example.r2.dev/composition.jpg','alt_uk','Фото','alt_en','Photo')));
  saved:=public.save_composition(c,1,doc,gen_random_uuid());
  result:=public.read_published_composition(saved->>'slug');
  assert result->'variants'->0->>'available'='2';
  assert not (result->'variants'->0 ? 'estimate'), 'Cost leaked into public DTO';
  assert not (result->'variants'->0 ? 'recipe'), 'Private recipe leaked';
  assert public.read_published_compositions(menu_id)->'total'='1'::jsonb;
  assert public.read_published_compositions(occasion)->'total'='1'::jsonb;
  assert exists(select from jsonb_array_elements(public.read_published_compositions(all_occasions)->'items') e where e->>'id'=c::text);
  assert public.list_compositions(c::text)->>'total'='1', 'Search should match the slug';

  result:=public.save_composition(candy_composition,null,doc||jsonb_build_object('product_type','sweet','slug','sweet-verification-'||candy_composition,'menu_ids',jsonb_build_array(gift_menu),'variants',jsonb_build_array(jsonb_build_object('id',gen_random_uuid(),'name_uk','Стандартна','name_en','Standard','price',2000,'recipe',jsonb_build_array(jsonb_build_object('flower_id',candy,'quantity',5)),'extras','[]'::jsonb))),gen_random_uuid());
  assert result->>'product_type'='sweet';
  assert result->'variants'->0->'estimate'->>'available'='2';
  assert result->'variants'->0->'estimate'->>'estimated_cost'='1000';
  assert public.read_published_composition(result->>'slug')->>'product_type'='sweet';
  assert public.read_published_compositions(gift_menu)->>'total'='1';
  doc:=doc||jsonb_build_object('slug','renamed-verification-'||c,'name_en','Changed English name');
  saved:=public.save_composition(c,2,doc,gen_random_uuid());
  assert saved->'aliases' ? ('spring-verification-'||c);
  assert public.read_published_composition('spring-verification-'||c)->>'slug'='renamed-verification-'||c;
  assert public.read_published_composition(c::text)->>'slug'=saved->>'slug';
  result:=doc||jsonb_build_object('slug','','status','draft','duplicated_from',c,'variants',jsonb_set(doc->'variants','{0,id}',to_jsonb(copied_variant)));
  result:=public.save_composition(copied,null,result,gen_random_uuid());
  assert result->>'status'='draft';
  assert result->>'duplicated_from'=c::text;
  assert public.read_composition_history(copied)->0->>'kind'='duplicated';
  assert public.read_composition_history(c)->0->'changed_fields' ? 'slug';
  doc:=doc||jsonb_build_object('status','archived');
  saved:=public.save_composition(c,3,doc,gen_random_uuid());
  assert public.read_published_composition(c::text) is null, 'Archived composition exposed';
  assert public.read_composition_history(c)->0->>'kind'='archived';
  doc:=doc||jsonb_build_object('status','draft');
  saved:=public.save_composition(c,4,doc,gen_random_uuid());
  assert public.read_composition_history(c)->0->>'kind'='restored';
  begin
    insert into public.compositions(id,slug,name_uk,name_en) values(gen_random_uuid(),'direct-write','Прямий запис','Direct write');
    raise exception 'Direct write was allowed';
  exception when insufficient_privilege then null; end;
  reset role;

  -- Warehouse changes are reflected without saving the composition again.
  update public.flowers set archived=true where id=f;
  assert public.read_composition(c)->'variants'->0->'estimate'->>'available'='0';
  update public.flowers set archived=false where id=f;
  update public.stock_batches set unit_cost=null where flower_id=f and received_date='2026-01-01';
  assert public.read_composition(c)->'variants'->0->'estimate'->'estimated_cost'='null'::jsonb;
  update public.stock_batches set unit_cost=100 where flower_id=f and received_date='2026-01-01';
  assert before_stock=(select jsonb_agg(to_jsonb(b) order by b.sequence) from public.stock_batches b), 'Composition actions changed stock';
  assert (select count(*) from public.compositions)=baseline+3;
end;
$$;

rollback;
