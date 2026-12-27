-- Run against the linked project with supabase db query --remote --file.
-- All fixtures and mutations are rolled back in this transaction.
begin;
set local role anon;
do $$
declare
  target_id uuid := gen_random_uuid();
  receipt_id uuid := gen_random_uuid();
  saved jsonb;
  previous_version integer;
  details jsonb := '{"name_uk":"Перевірка","name_en":"Verification","variety":"Stock regression","color":"White","kind":"flower","minimum":20,"sale_price":12995}';
  received jsonb := jsonb_build_object('kind','receipt','amount',18,'unit_cost',9995,
    'operation_date',(clock_timestamp() at time zone 'Europe/Kyiv')::date,
    'reason','delivery','comment','','expected_version',1);
begin
  saved := public.save_flower(target_id,null,details);
  assert (saved->>'quantity')::integer=0;
  assert (saved->>'sale_price')::integer=12995;
  assert (saved->>'needs_restock')::boolean;
  assert public.save_flower(target_id,null,details)=saved, 'Create retry must be idempotent';

  saved := public.record_stock_movement(receipt_id,target_id,received);
  assert (saved->>'quantity')::integer=18;
  assert (saved->>'available')::integer=18;
  assert public.record_stock_movement(receipt_id,target_id,received)=saved;
  assert (select count(*)=1 from public.stock_movements where stock_movements.flower_id=target_id);

  begin
    perform public.record_stock_movement(receipt_id,target_id,received||'{"amount":19}');
    raise exception 'Expected idempotency conflict';
  exception when sqlstate 'PT409' then null;
  end;

  saved := public.record_stock_movement(gen_random_uuid(),target_id,received||'{"kind":"write_off","amount":7,"unit_cost":null,"reason":"damaged"}');
  assert (saved->>'quantity')::integer=11;
  begin
    perform public.record_stock_movement(gen_random_uuid(),target_id,received||'{"kind":"write_off","amount":12,"unit_cost":null,"reason":"wilted"}');
    raise exception 'Expected insufficient stock';
  exception when sqlstate 'PT422' then null;
  end;
  assert (select quantity=11 from public.flowers where id=target_id);

  begin
    perform public.record_stock_movement(gen_random_uuid(),target_id,received||'{"kind":"recount","amount":9,"unit_cost":null,"reason":"count","comment":"Counted","expected_version":1}');
    raise exception 'Expected stale stocktake conflict';
  exception when sqlstate 'PT409' then null;
  end;
  saved := public.record_stock_movement(gen_random_uuid(),target_id,received||jsonb_build_object(
    'kind','recount','amount',9,'unit_cost',null,'reason','count','comment','Counted',
    'expected_version',(saved->>'version')::integer));
  assert (saved->>'quantity')::integer=9;
  assert (select count(*)=3 from public.stock_movements where stock_movements.flower_id=target_id);

  previous_version := (saved->>'version')::integer;
  saved := public.save_flower(target_id,previous_version,details||'{"minimum":5,"name_en":"Updated verification"}');
  assert saved->>'name_en'='Updated verification';
  assert not (saved->>'needs_restock')::boolean;
  begin
    perform public.save_flower(target_id,previous_version,details);
    raise exception 'Expected stale edit conflict';
  exception when sqlstate 'PT409' then null;
  end;

  saved := public.archive_flower(target_id,(saved->>'version')::integer,true);
  assert (saved->>'archived')::boolean;
  assert (saved->>'quantity')::integer=9;
  begin
    perform public.record_stock_movement(gen_random_uuid(),target_id,received);
    raise exception 'Expected archived flower rejection';
  exception when sqlstate 'PT422' then null;
  end;
  saved := public.archive_flower(target_id,(saved->>'version')::integer,false);
  assert not (saved->>'archived')::boolean;
  assert (select count(*)=3 from public.stock_movements where stock_movements.flower_id=target_id);

  begin
    update public.flowers set quantity=500 where id=target_id;
    raise exception 'Expected direct stock write rejection';
  exception when insufficient_privilege then null;
  end;
  begin
    delete from public.stock_movements where stock_movements.flower_id=target_id;
    raise exception 'Expected ledger deletion rejection';
  exception when insufficient_privilege then null;
  end;
  raise notice 'Inventory RPC, ledger, idempotency, conflicts, archive and permissions passed';
end;
$$;
rollback;
