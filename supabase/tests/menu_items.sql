begin;
set local role anon;
do $$
declare
  current_items jsonb:=public.read_crm_menu()->'gifts';
  standard jsonb:=current_items->0;
  entry jsonb:=jsonb_build_object('id',gen_random_uuid(),'slug','menu-verification','uk','Перевірка меню','en','Menu verification','visible',true,'isDefault',false,'href','');
  result jsonb;
  previous jsonb;
begin
  assert (standard->>'isDefault')::boolean;
  assert standard->>'href'='/bouquets?section=gifts';
  assert to_regclass('public.categories') is null;

  result:=public.save_menu_section('gifts',current_items,jsonb_build_array(standard))->'gifts';
  assert jsonb_array_length(result)=1;
  previous:=result;
  result:=public.save_menu_section('gifts',previous,result||jsonb_build_array(entry))->'gifts';
  assert jsonb_array_length(result)=2;
  assert result->1->>'href'='/bouquets?section=gifts&item=menu-verification';
  previous:=result;
  result:=public.save_menu_section('gifts',previous,jsonb_set(result,'{1,visible}','false'))->'gifts';
  assert jsonb_array_length(public.read_menu()->'gifts')=1;
  assert jsonb_array_length(public.read_crm_menu()->'gifts')=2;

  begin
    perform public.save_menu_section('gifts',result,'[]');
    raise exception 'Expected standard item deletion rejection';
  exception when sqlstate 'PT422' then null; end;
  begin
    perform public.save_menu_section('gifts',result,jsonb_set(result,'{0,visible}','false'));
    raise exception 'Expected standard item hiding rejection';
  exception when sqlstate 'PT422' then null; end;
  begin
    perform public.save_menu_section('gifts',result,jsonb_set(result,'{0,uk}','"Змінений стандартний"'));
    raise exception 'Expected standard item rename rejection';
  exception when sqlstate 'PT422' then null; end;
  begin
    perform public.save_menu_section('gifts',previous,result);
    raise exception 'Expected stale snapshot conflict';
  exception when sqlstate 'PT409' then null; end;
  assert (public.read_crm_menu()->'gifts'->0)=standard;
  assert not has_table_privilege('anon','public.menu_items','update');
end;
$$;
reset role;
do $$
begin
  begin
    delete from public.menu_items where section='gifts' and is_default;
    raise exception 'Expected direct default deletion rejection';
  exception when sqlstate 'PT422' then null; end;
  begin
    update public.menu_items set visible=false where section='gifts' and is_default;
    raise exception 'Expected direct default mutation rejection';
  exception when sqlstate 'PT422' then null; end;
  assert (select count(*)=3 from public.menu_items where is_default);
end;
$$;
rollback;
