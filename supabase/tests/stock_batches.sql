-- Verify the linked database inside one transaction. No fixtures are committed.
begin;
set local role anon;
do $$
declare
  target uuid:=gen_random_uuid(); other_flower uuid:=gen_random_uuid();
  first_receipt uuid:=gen_random_uuid(); second_receipt uuid:=gen_random_uuid();
  third_receipt uuid:=gen_random_uuid(); expense uuid:=gen_random_uuid();
  saved jsonb; payload jsonb; counted jsonb; history jsonb; unknown_batch uuid;
  expense_count integer;
  today date:=(clock_timestamp() at time zone 'Europe/Kyiv')::date;
  details jsonb:='{"name_uk":"FIFO перевірка","name_en":"FIFO verification","kind":"flower","minimum":5,"sale_price":12500}';
begin
  saved:=public.save_flower(target,null,details);
  payload:=jsonb_build_object('kind','receipt','amount',10,'unit_cost',5000,'operation_date',today-2,'reason','delivery','comment','','expected_version',1);
  saved:=public.record_stock_movement(first_receipt,target,payload);
  saved:=public.record_stock_movement(second_receipt,target,payload||jsonb_build_object('amount',20,'unit_cost',6500,'operation_date',today-1));
  assert (saved->>'quantity')::integer=30;
  payload:=payload||jsonb_build_object('kind','write_off','amount',15,'unit_cost',null,'operation_date',today,'reason','damaged');
  saved:=public.record_stock_movement(expense,target,payload);
  assert (saved->>'quantity')::integer=15;
  assert (select quantity=0 from public.stock_batches where id=first_receipt);
  assert (select quantity=15 from public.stock_batches where id=second_receipt);
  assert (select count(*)=2 from public.stock_allocations where movement_id=expense);
  assert (select sum(-quantity_delta::bigint*unit_cost)=82500 from public.stock_allocations where movement_id=expense);
  assert public.record_stock_movement(expense,target,payload)=saved;
  assert (select count(*)=2 from public.stock_allocations where movement_id=expense), 'Retry duplicated allocation';

  saved:=public.record_stock_movement(third_receipt,target,jsonb_build_object('kind','receipt','amount',5,'unit_cost',8000,'operation_date',today,'reason','delivery','comment',''));
  saved:=public.record_stock_movement(gen_random_uuid(),target,payload||jsonb_build_object('amount',2,'batch_id',third_receipt));
  assert (select quantity=3 from public.stock_batches where id=third_receipt);
  assert (select quantity=15 from public.stock_batches where id=second_receipt), 'Specific batch ignored';

  counted:=jsonb_build_object('kind','recount','amount',12,'unit_cost',null,'operation_date',today,'reason','count','comment','Counted batch','batch_id',second_receipt,'expected_version',(saved->>'version')::integer);
  saved:=public.record_stock_movement(gen_random_uuid(),target,counted);
  assert (saved->>'quantity')::integer=15;
  assert (select quantity=12 from public.stock_batches where id=second_receipt);
  saved:=public.record_stock_movement(gen_random_uuid(),target,counted||jsonb_build_object('amount',14,'expected_version',(saved->>'version')::integer));
  assert (saved->>'quantity')::integer=17;
  assert (select quantity=14 and initial_quantity=20 from public.stock_batches where id=second_receipt);
  begin
    perform public.record_stock_movement(gen_random_uuid(),target,counted);
    raise exception 'Expected stale stocktake conflict';
  exception when sqlstate 'PT409' then null; end;
  begin
    perform public.record_stock_movement(gen_random_uuid(),target,counted-'batch_id'||jsonb_build_object('expected_version',(saved->>'version')::integer));
    raise exception 'Expected batch selection requirement';
  exception when sqlstate 'PT422' then null; end;

  select count(*) into expense_count from public.stock_movements where flower_id=target;
  begin
    perform public.record_stock_movement(gen_random_uuid(),target,payload||'{"amount":999}');
    raise exception 'Expected insufficient stock';
  exception when sqlstate 'PT422' then null; end;
  assert (select count(*)=expense_count from public.stock_movements where flower_id=target), 'Failed expense changed ledger';
  assert (select quantity=17 from public.flowers where id=target);

  perform public.save_flower(other_flower,null,details);
  begin
    perform public.record_stock_movement(gen_random_uuid(),other_flower,payload||jsonb_build_object('amount',1,'batch_id',second_receipt));
    raise exception 'Expected batch/flower ownership validation';
  exception when sqlstate 'PT422' then null; end;
  begin
    perform public.record_stock_movement(gen_random_uuid(),target,payload||jsonb_build_object('amount',1,'batch_id',second_receipt,'operation_date',today-3));
    raise exception 'Expected operation date validation';
  exception when sqlstate 'PT422' then null; end;

  history:=public.read_stock_history(target,null);
  assert exists(select from jsonb_array_elements(history) m where m->>'id'=expense::text and jsonb_array_length(m->'allocations')=2);
  assert (select coalesce(sum(quantity),0) from public.stock_batches where flower_id=target)=(select quantity from public.flowers where id=target);

  -- Older callers may introduce an unpriced opening balance.
  saved:=public.record_stock_movement(gen_random_uuid(),other_flower,jsonb_build_object('kind','recount','amount',10,'unit_cost',null,'operation_date',today,'reason','count','comment','Opening balance','expected_version',1));
  select id into unknown_batch from public.stock_batches where flower_id=other_flower;
  assert (select unit_cost is null from public.stock_batches where id=unknown_batch);
  begin
    perform public.confirm_batch_cost(unknown_batch,1,1735,'Verified delivery note');
    raise exception 'Expected stale cost confirmation conflict';
  exception when sqlstate 'PT409' then null; end;
  saved:=public.confirm_batch_cost(unknown_batch,(saved->>'version')::integer,1735,'Verified delivery note');
  assert (select unit_cost=1735 from public.stock_batches where id=unknown_batch);
  assert public.confirm_batch_cost(unknown_batch,(saved->>'version')::integer,1735,'Verified delivery note')=saved;
  assert (select unit_cost is null from public.stock_allocations where batch_id=unknown_batch), 'Historical cost was overwritten';
  perform public.record_stock_movement(gen_random_uuid(),other_flower,payload||jsonb_build_object('amount',1,'batch_id',unknown_batch));
  assert (select count(*)=1 from public.stock_allocations where batch_id=unknown_batch and unit_cost=1735);
  assert not has_table_privilege('anon','public.stock_batches','update');
  assert not has_table_privilege('anon','public.stock_allocations','insert');
end;
$$;
reset role;
do $$
declare
  target uuid:=gen_random_uuid(); batch1 uuid:=gen_random_uuid(); batch2 uuid:=gen_random_uuid();
  today date:=(clock_timestamp() at time zone 'Europe/Kyiv')::date;
  receipt jsonb:=jsonb_build_object('kind','receipt','amount',10,'unit_cost',1000,'operation_date',today,'reason','delivery','comment','');
begin
  perform public.save_flower(target,null,'{"name_uk":"Резерв FIFO","name_en":"Reserved FIFO","kind":"flower","minimum":0,"sale_price":1000}');
  perform public.record_stock_movement(batch1,target,receipt);
  perform public.record_stock_movement(batch2,target,receipt||'{"amount":20}');
  update public.stock_batches set reserved=7 where id=batch1;
  update public.flowers set reserved=7 where id=target;
  perform public.record_stock_movement(gen_random_uuid(),target,receipt||'{"kind":"write_off","amount":8,"unit_cost":null,"reason":"damaged"}');
  assert (select quantity=7 and reserved=7 from public.stock_batches where id=batch1);
  assert (select quantity=15 from public.stock_batches where id=batch2);
  assert (select quantity=22 and reserved=7 from public.flowers where id=target);
end;
$$;
rollback;
