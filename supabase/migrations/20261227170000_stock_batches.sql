begin;
-- Keep the original ledger and attach batch allocations to it.
lock table public.flowers, public.stock_movements in share row exclusive mode;
alter table public.stock_movements add constraint stock_movement_flower unique (id,flower_id);

create table public.stock_batches (
  id uuid primary key default gen_random_uuid(),
  sequence bigint generated always as identity unique,
  flower_id uuid not null references public.flowers(id),
  source_movement_id uuid unique,
  received_date date not null,
  initial_quantity integer not null check(initial_quantity>0),
  quantity integer not null check(quantity>=0),
  reserved integer not null default 0 check(reserved between 0 and quantity),
  unit_cost integer check(unit_cost>=0),
  legacy boolean not null default false,
  cost_confirmed_at timestamptz,
  cost_comment text not null default '' check(length(cost_comment)<=2000),
  created_at timestamptz not null default clock_timestamp(),
  unique(id,flower_id),
  foreign key(source_movement_id,flower_id) references public.stock_movements(id,flower_id)
);
create index stock_batches_fifo on public.stock_batches(flower_id,received_date,sequence) where quantity>0;

create table public.stock_allocations (
  movement_id uuid not null,
  batch_id uuid not null,
  flower_id uuid not null,
  quantity_delta integer not null check(quantity_delta<>0),
  unit_cost integer check(unit_cost>=0),
  migrated boolean not null default false,
  primary key(movement_id,batch_id),
  foreign key(movement_id,flower_id) references public.stock_movements(id,flower_id),
  foreign key(batch_id,flower_id) references public.stock_batches(id,flower_id)
);
create index stock_allocations_batch on public.stock_allocations(batch_id);
alter table public.stock_batches enable row level security;
alter table public.stock_allocations enable row level security;
revoke all on public.stock_batches,public.stock_allocations from public,anon,authenticated;
grant select on public.stock_batches,public.stock_allocations to anon,authenticated;
create policy crm_read_batches on public.stock_batches for select to anon,authenticated using(true);
create policy crm_read_allocations on public.stock_allocations for select to anon,authenticated using(true);

-- Replay old quantities without assigning an invented cost to stocktake gains.
-- Historical FIFO allocations are explicitly marked as reconstructed.
do $$
declare
  f record; m record; b record; batch uuid; balance integer; remaining integer; taken integer;
begin
  for f in select * from public.flowers order by id loop
    balance:=0;
    for m in select * from public.stock_movements where flower_id=f.id order by sequence loop
      if m.quantity_before<>balance then
        if balance<>0 or exists(select from public.stock_batches where flower_id=f.id) then
          raise exception 'Inconsistent existing stock history for %',f.id;
        end if;
        insert into public.stock_batches(flower_id,received_date,initial_quantity,quantity,legacy)
          values(f.id,m.operation_date,m.quantity_before,m.quantity_before,true);
        balance:=m.quantity_before;
      end if;
      if m.delta>0 then
        insert into public.stock_batches(flower_id,source_movement_id,received_date,
          initial_quantity,quantity,unit_cost,legacy)
          values(f.id,m.id,m.operation_date,m.delta,m.delta,m.unit_cost,true)
          returning id into batch;
        insert into public.stock_allocations values(m.id,batch,f.id,m.delta,m.unit_cost,true);
      elsif m.delta<0 then
        remaining:=-m.delta;
        for b in select * from public.stock_batches
          where flower_id=f.id and quantity>0 order by received_date,sequence loop
          taken:=least(remaining,b.quantity);
          update public.stock_batches set quantity=quantity-taken where id=b.id;
          insert into public.stock_allocations values(m.id,b.id,f.id,-taken,b.unit_cost,true);
          remaining:=remaining-taken;
          exit when remaining=0;
        end loop;
        if remaining<>0 then raise exception 'Insufficient legacy batches for %',f.id; end if;
      end if;
      balance:=m.quantity_after;
    end loop;
    if balance=0 and f.quantity>0 and not exists(select from public.stock_batches where flower_id=f.id) then
      insert into public.stock_batches(flower_id,received_date,initial_quantity,quantity,legacy)
        values(f.id,(f.created_at at time zone 'Europe/Kyiv')::date,f.quantity,f.quantity,true);
    end if;
    if (select coalesce(sum(quantity),0) from public.stock_batches where flower_id=f.id)<>f.quantity then
      raise exception 'Batch balance mismatch for %',f.id;
    end if;
    remaining:=f.reserved;
    for b in select * from public.stock_batches where flower_id=f.id and quantity>0 order by received_date,sequence loop
      taken:=least(remaining,b.quantity);
      update public.stock_batches set reserved=taken where id=b.id;
      remaining:=remaining-taken;
      exit when remaining=0;
    end loop;
  end loop;
end;
$$;

create or replace function public.record_stock_movement(request_id uuid,flower_id uuid,movement jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  flower public.flowers; previous public.stock_movements; b public.stock_batches;
  operation text:=movement->>'kind';
  amount integer:=(movement->>'amount')::integer;
  cost integer:=(movement->>'unit_cost')::integer;
  dated date:=(movement->>'operation_date')::date;
  why text:=movement->>'reason';
  note text:=btrim(coalesce(movement->>'comment',''));
  selected_batch uuid:=nullif(movement->>'batch_id','')::uuid;
  after_count bigint; difference integer; remaining integer; taken integer;
begin
  if request_id is null or flower_id is null or dated is null
    or dated>(clock_timestamp() at time zone 'Europe/Kyiv')::date
    or amount is null or amount<0 or operation is null
    or operation not in ('receipt','write_off','recount') then raise invalid_parameter_value; end if;
  select * into flower from public.flowers f where f.id=flower_id for update;
  if not found then raise exception 'stock_not_found' using errcode='PT404'; end if;
  select * into previous from public.stock_movements where id=request_id;
  if found then
    if previous.flower_id<>flower_id or previous.request_payload is distinct from movement then
      raise exception 'stock_conflict' using errcode='PT409';
    end if;
    return to_jsonb(flower);
  end if;
  if flower.archived then raise exception 'stock_archived' using errcode='PT422'; end if;
  if (select coalesce(sum(quantity),0) from public.stock_batches s where s.flower_id=flower.id)<>flower.quantity
    or (select coalesce(sum(reserved),0) from public.stock_batches s where s.flower_id=flower.id)<>flower.reserved then
    raise exception 'stock_batch_balance' using errcode='PT409';
  end if;
  if selected_batch is not null then
    select * into b from public.stock_batches s where s.id=selected_batch and s.flower_id=flower.id for update;
    if not found then raise exception 'stock_batch_missing' using errcode='PT422'; end if;
    if dated<b.received_date then raise exception 'stock_batch_date' using errcode='PT422'; end if;
  end if;

  if operation='receipt' then
    if amount=0 or cost is null or cost<0 or why is distinct from 'delivery'
      or selected_batch is not null then raise invalid_parameter_value; end if;
    difference:=amount;
  elsif operation='write_off' then
    if amount=0 or cost is not null or why is null or why not in ('wilted','damaged','other')
      or (why='other' and note='') then raise invalid_parameter_value; end if;
    difference:=-amount;
  else
    if cost is not null or why is distinct from 'count' or note='' then raise invalid_parameter_value; end if;
    if flower.version is distinct from (movement->>'expected_version')::integer then
      raise exception 'stock_conflict' using errcode='PT409';
    end if;
    if selected_batch is null then
      -- Preserve older callers when only one batch exists.
      if (select count(*) from public.stock_batches s where s.flower_id=flower.id)>1 then
        raise exception 'stock_batch_required' using errcode='PT422';
      end if;
      select * into b from public.stock_batches s where s.flower_id=flower.id for update;
      selected_batch:=b.id;
    end if;
    if b.id is not null and dated<b.received_date then
      raise exception 'stock_batch_date' using errcode='PT422';
    end if;
    difference:=amount-coalesce(b.quantity,0);
  end if;
  after_count:=flower.quantity::bigint+difference;
  if after_count<flower.reserved then raise exception 'stock_insufficient' using errcode='PT422'; end if;
  if after_count>2147483647 then raise numeric_value_out_of_range; end if;

  insert into public.stock_movements(id,flower_id,kind,quantity_before,quantity_after,delta,
    unit_cost,operation_date,reason,comment,request_payload,created_by)
    values(request_id,flower.id,operation,flower.quantity,after_count::integer,difference,cost,dated,why,note,movement,auth.uid());

  if operation='receipt' or (operation='recount' and selected_batch is null and difference>0) then
    insert into public.stock_batches(id,flower_id,source_movement_id,received_date,initial_quantity,
      quantity,unit_cost)
      values(request_id,flower.id,request_id,dated,difference,difference,cost) returning * into b;
    insert into public.stock_allocations values(request_id,b.id,flower.id,difference,cost,false);
  elsif operation='recount' and selected_batch is not null then
    if amount<b.reserved then raise exception 'stock_insufficient' using errcode='PT422'; end if;
    update public.stock_batches set quantity=amount where id=b.id;
    if difference<>0 then
      insert into public.stock_allocations values(request_id,b.id,flower.id,difference,b.unit_cost,false);
    end if;
  elsif operation='write_off' then
    remaining:=amount;
    for b in select * from public.stock_batches s where s.flower_id=flower.id
      and s.quantity>s.reserved and s.received_date<=dated
      and (selected_batch is null or s.id=selected_batch)
      order by s.received_date,s.sequence for update loop
      taken:=least(remaining,b.quantity-b.reserved);
      update public.stock_batches set quantity=quantity-taken where id=b.id;
      insert into public.stock_allocations values(request_id,b.id,flower.id,-taken,b.unit_cost,false);
      remaining:=remaining-taken;
      exit when remaining=0;
    end loop;
    if remaining<>0 then raise exception 'stock_insufficient' using errcode='PT422'; end if;
  end if;
  update public.flowers set quantity=after_count::integer,version=version+1,updated_at=clock_timestamp()
    where id=flower.id returning * into flower;
  return to_jsonb(flower);
end;
$$;

create function public.confirm_batch_cost(target_batch uuid,expected_version integer,unit_cost integer,comment text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare f public.flowers; b public.stock_batches;
begin
  select f1.* into f from public.flowers f1 join public.stock_batches b1 on b1.flower_id=f1.id
    where b1.id=target_batch for update of f1;
  if not found then raise exception 'stock_batch_missing' using errcode='PT404'; end if;
  select * into b from public.stock_batches where id=target_batch for update;
  if unit_cost is null or unit_cost<0 or length(btrim(coalesce(comment,''))) not between 1 and 2000 then
    raise invalid_parameter_value;
  end if;
  if b.unit_cost is not null then
    if b.unit_cost=unit_cost then return to_jsonb(f); end if;
    raise exception 'stock_conflict' using errcode='PT409';
  end if;
  if f.version is distinct from expected_version then raise exception 'stock_conflict' using errcode='PT409'; end if;
  update public.stock_batches set unit_cost=confirm_batch_cost.unit_cost,
    cost_comment=btrim(comment),cost_confirmed_at=clock_timestamp() where id=target_batch;
  update public.flowers set version=version+1,updated_at=clock_timestamp() where id=f.id returning * into f;
  return to_jsonb(f);
end;
$$;
revoke all on function public.confirm_batch_cost(uuid,integer,integer,text) from public,anon,authenticated;
grant execute on function public.confirm_batch_cost(uuid,integer,integer,text) to anon,authenticated;

create function public.read_stock_history(target_flower uuid,before_sequence bigint default null)
returns jsonb language sql stable security invoker set search_path='' as $$
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'id',m.id,'sequence',m.sequence,'kind',m.kind,
      'quantity_before',m.quantity_before,'quantity_after',m.quantity_after,'delta',m.delta,
      'unit_cost',m.unit_cost,'operation_date',m.operation_date,'created_at',m.created_at,
      'reason',m.reason,'comment',m.comment,
      'allocations',(
        select coalesce(jsonb_agg(jsonb_build_object(
          'batch_id',b.id,'batch_sequence',b.sequence,'received_date',b.received_date,
          'quantity_delta',a.quantity_delta,'unit_cost',a.unit_cost,'migrated',a.migrated
        ) order by b.received_date,b.sequence),'[]'::jsonb)
        from public.stock_allocations a join public.stock_batches b on b.id=a.batch_id
        where a.movement_id=m.id
      )
    ) order by m.sequence desc
  ),'[]'::jsonb)
  from (
    select * from public.stock_movements where flower_id=target_flower
      and (before_sequence is null or sequence<before_sequence)
    order by sequence desc limit 26
  ) m;
$$;
revoke all on function public.read_stock_history(uuid,bigint) from public,anon,authenticated;
grant execute on function public.read_stock_history(uuid,bigint) to anon,authenticated;

commit;
