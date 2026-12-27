-- CRM currently operates without authentication by explicit project choice.
-- Only RPCs can mutate inventory. The ledger has no client write privileges.
create table public.flowers (
  id uuid primary key,
  name_uk text not null check (length(btrim(name_uk)) between 1 and 200),
  name_en text not null check (length(btrim(name_en)) between 1 and 200),
  variety text not null default '' check (length(variety) <= 120),
  color text not null default '' check (length(color) <= 120),
  kind text not null check (kind in ('flower', 'foliage', 'dried')),
  minimum integer not null default 0 check (minimum >= 0),
  sale_price integer not null default 0 check (sale_price >= 0),
  quantity integer not null default 0 check (quantity >= 0),
  reserved integer not null default 0 check (reserved between 0 and quantity),
  available integer generated always as (quantity-reserved) stored,
  needs_restock boolean generated always as (quantity-reserved < minimum) stored,
  archived boolean not null default false,
  version integer not null default 1,
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp()
);

create table public.stock_movements (
  id uuid primary key,
  sequence bigint generated always as identity unique,
  flower_id uuid not null references public.flowers(id),
  kind text not null check (kind in ('receipt', 'write_off', 'recount')),
  quantity_before integer not null check (quantity_before >= 0),
  quantity_after integer not null check (quantity_after >= 0),
  delta integer not null,
  unit_cost integer check (unit_cost >= 0),
  operation_date date not null,
  reason text not null,
  comment text not null default '' check (length(comment) <= 2000),
  request_payload jsonb not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default clock_timestamp(),
  check (quantity_after = quantity_before + delta),
  check (
    (kind = 'receipt' and delta > 0 and unit_cost is not null and reason = 'delivery')
    or (kind = 'write_off' and delta < 0 and unit_cost is null and reason in ('wilted','damaged','other'))
    or (kind = 'recount' and unit_cost is null and reason = 'count')
  )
);
create index stock_movements_flower_sequence on public.stock_movements (flower_id, sequence desc);

alter table public.flowers enable row level security;
alter table public.stock_movements enable row level security;
revoke all on public.flowers, public.stock_movements from public, anon, authenticated;
grant select on public.flowers, public.stock_movements to anon, authenticated;
create policy crm_read_flowers on public.flowers for select to anon, authenticated using (true);
create policy crm_read_stock_movements on public.stock_movements for select to anon, authenticated using (true);

create function public.save_flower(flower_id uuid, expected_version integer, details jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  saved public.flowers;
begin
  if flower_id is null or jsonb_typeof(details) is distinct from 'object' then
    raise invalid_parameter_value;
  end if;
  if expected_version is null then
    insert into public.flowers(id,name_uk,name_en,variety,color,kind,minimum,sale_price)
    values (flower_id,btrim(details->>'name_uk'),btrim(details->>'name_en'),
      btrim(coalesce(details->>'variety','')),btrim(coalesce(details->>'color','')),
      details->>'kind',(details->>'minimum')::integer,(details->>'sale_price')::integer)
    on conflict (id) do nothing returning * into saved;
    if not found then
      select * into saved from public.flowers where id=flower_id;
      if saved.name_uk is distinct from btrim(details->>'name_uk')
        or saved.name_en is distinct from btrim(details->>'name_en')
        or saved.variety is distinct from btrim(coalesce(details->>'variety',''))
        or saved.color is distinct from btrim(coalesce(details->>'color',''))
        or saved.kind is distinct from details->>'kind'
        or saved.minimum is distinct from (details->>'minimum')::integer
        or saved.sale_price is distinct from (details->>'sale_price')::integer then
        raise exception 'stock_conflict' using errcode='PT409';
      end if;
    end if;
  else
    update public.flowers set name_uk=btrim(details->>'name_uk'),name_en=btrim(details->>'name_en'),
      variety=btrim(coalesce(details->>'variety','')),color=btrim(coalesce(details->>'color','')),
      kind=details->>'kind',minimum=(details->>'minimum')::integer,
      sale_price=(details->>'sale_price')::integer,version=version+1,updated_at=clock_timestamp()
      where id=flower_id and version=expected_version returning * into saved;
    if not found then raise exception 'stock_conflict' using errcode='PT409'; end if;
  end if;
  return to_jsonb(saved);
end;
$$;

create function public.archive_flower(flower_id uuid, expected_version integer, archive boolean)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare saved public.flowers;
begin
  select * into saved from public.flowers where id=flower_id for update;
  if not found then raise exception 'stock_not_found' using errcode='PT404'; end if;
  if archive is null then raise invalid_parameter_value; end if;
  if saved.archived = archive then return to_jsonb(saved); end if;
  if saved.version is distinct from expected_version then
    raise exception 'stock_conflict' using errcode='PT409';
  end if;
  update public.flowers set archived=archive,version=version+1,updated_at=clock_timestamp()
    where id=flower_id returning * into saved;
  return to_jsonb(saved);
end;
$$;

create function public.record_stock_movement(request_id uuid, flower_id uuid, movement jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  flower public.flowers;
  previous public.stock_movements;
  operation text := movement->>'kind';
  amount integer := (movement->>'amount')::integer;
  cost integer := (movement->>'unit_cost')::integer;
  dated date := (movement->>'operation_date')::date;
  why text := movement->>'reason';
  note text := btrim(coalesce(movement->>'comment',''));
  after_count bigint;
begin
  if request_id is null or flower_id is null or dated is null
    or dated > (clock_timestamp() at time zone 'Europe/Kyiv')::date
    or amount is null or amount < 0
    or operation is null or operation not in ('receipt','write_off','recount') then
    raise invalid_parameter_value;
  end if;
  select * into flower from public.flowers f where f.id=flower_id for update;
  if not found then raise exception 'stock_not_found' using errcode='PT404'; end if;
  select * into previous from public.stock_movements where id=request_id;
  if found then
    if previous.flower_id <> flower_id or previous.request_payload is distinct from movement then
      raise exception 'stock_conflict' using errcode='PT409';
    end if;
    return to_jsonb(flower);
  end if;
  if flower.archived then raise exception 'stock_archived' using errcode='PT422'; end if;
  if operation='receipt' then
    if amount=0 or cost is null or cost<0 or why is distinct from 'delivery' then
      raise invalid_parameter_value;
    end if;
    after_count := flower.quantity::bigint+amount;
  elsif operation='write_off' then
    if amount=0 or cost is not null or why is null or why not in ('wilted','damaged','other')
      or (why='other' and note='') then raise invalid_parameter_value; end if;
    after_count := flower.quantity::bigint-amount;
  else
    if cost is not null or why is distinct from 'count' or note='' then raise invalid_parameter_value; end if;
    if flower.version is distinct from (movement->>'expected_version')::integer then
      raise exception 'stock_conflict' using errcode='PT409';
    end if;
    after_count := amount;
  end if;
  if after_count<flower.reserved then
    raise exception 'stock_insufficient' using errcode='PT422';
  end if;
  if after_count>2147483647 then raise numeric_value_out_of_range; end if;

  insert into public.stock_movements(id,flower_id,kind,quantity_before,quantity_after,delta,
    unit_cost,operation_date,reason,comment,request_payload,created_by)
    values(request_id,flower_id,operation,flower.quantity,after_count::integer,
      (after_count-flower.quantity)::integer,cost,dated,why,note,movement,auth.uid());
  update public.flowers set quantity=after_count::integer,version=version+1,updated_at=clock_timestamp()
    where id=flower_id returning * into flower;
  return to_jsonb(flower);
end;
$$;

revoke all on function public.save_flower(uuid,integer,jsonb) from public,anon,authenticated;
revoke all on function public.archive_flower(uuid,integer,boolean) from public,anon,authenticated;
revoke all on function public.record_stock_movement(uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.save_flower(uuid,integer,jsonb) to anon,authenticated;
grant execute on function public.archive_flower(uuid,integer,boolean) to anon,authenticated;
grant execute on function public.record_stock_movement(uuid,uuid,jsonb) to anon,authenticated;

create function public.stock_summary() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'quantity', coalesce(sum(quantity),0),
    'reserved', coalesce(sum(reserved),0),
    'low', count(*) filter (where needs_restock)
  ) from public.flowers where not archived;
$$;
revoke all on function public.stock_summary() from public,anon,authenticated;
grant execute on function public.stock_summary() to anon,authenticated;
