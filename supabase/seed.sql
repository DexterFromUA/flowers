-- Run manually in Supabase SQL Editor or via supabase db query --remote --file.
-- Replace one NULL below with a quoted UUID or a phone in international format.
-- If both are provided, they must identify the same Supabase Auth user.
do $$
declare
  admin_id uuid := null;
  admin_phone text := null; -- e.g. '+380XXXXXXXXX'
  matched_id uuid;
begin
  if admin_id is null and admin_phone is null then
    raise exception 'Set admin_id or admin_phone before running this script';
  end if;
  if admin_phone is not null and admin_phone !~ '^[+]?[1-9][0-9]{6,14}$' then
    raise exception 'Use an international phone number with country code';
  end if;
  select id into strict matched_id from auth.users
    where deleted_at is null
      and (admin_id is null or id = admin_id)
      and (admin_phone is null or ltrim(phone, '+') = ltrim(admin_phone, '+'));
  insert into public.crm_admins (user_id) values (matched_id) on conflict do nothing;
  raise notice 'CRM administrator: %', matched_id;
exception
  when no_data_found then raise exception 'No matching Supabase Auth user';
  when too_many_rows then raise exception 'Ambiguous phone number. Use admin_id';
end;
$$;
