begin;
set local role anon;
do $$
declare
  current_items jsonb:=public.read_crm_menu()->'gifts';
  standard jsonb:=current_items->0;
  first_id uuid:=gen_random_uuid();
  second_id uuid:=gen_random_uuid();
  entry jsonb:=jsonb_build_object('id',first_id,'slug',null,'uk','Весняні композиції','en','Spring arrangements','visible',true,'isDefault',false,'href','');
  result jsonb;
  previous jsonb;
begin
  assert public.slugify_menu_name('Київ, півонії та троянди')='kyiv-pivonii-ta-troiandy';
  assert public.slugify_menu_name('Café & Roses')='cafe-roses';
  result:=public.save_menu_section('gifts',current_items,jsonb_build_array(standard,entry))->'gifts';
  assert result->1->>'slug'='spring-arrangements';
  previous:=result;
  result:=public.save_menu_section('gifts',previous,result||jsonb_build_array(entry||jsonb_build_object('id',second_id)))->'gifts';
  assert result->2->>'slug'='spring-arrangements-2';
  previous:=result;
  result:=public.save_menu_section('gifts',previous,jsonb_set(result,'{1,uk}','"Нова назва"'))->'gifts';
  assert result->1->>'slug'='spring-arrangements', 'Label edit changed a stable URL';
  previous:=result;
  result:=public.save_menu_section('gifts',previous,jsonb_set(result,'{1,en}','"New English name"'))->'gifts';
  assert result->1->>'slug'='spring-arrangements', 'English label edit changed a stable URL';
  previous:=result;
  result:=public.save_menu_section('gifts',previous,jsonb_set(result,'{1,slug}','"spring-flowers"'))->'gifts';
  assert result->1->'aliases' ? 'spring-arrangements';
  begin
    perform public.save_menu_section('gifts',result,jsonb_set(result,'{2,slug}','"spring-arrangements"'));
    raise exception 'Expected old URL reservation';
  exception when sqlstate 'PT422' then null; end;
  previous:=result;
  result:=public.save_menu_section('gifts',previous,jsonb_set(result,'{1,slug}','"spring-bouquets"'))->'gifts';
  assert result->1->'aliases' ? 'spring-flowers';
  assert result->1->'aliases' ? 'spring-arrangements';
  assert (result->0)=standard;
end;
$$;
rollback;
