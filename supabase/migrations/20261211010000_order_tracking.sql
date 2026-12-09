-- Order tracking: a customer finds their order at /track with its ref and
-- the phone number they gave at checkout. The phone is required at checkout
-- from now on; older orders have none and can't be tracked this way (the
-- team, and signed-in customers in Your account, still see them).
--
-- Phones are stored as digits with the country code, no "+", e.g.
-- 919812345678 (src/lib/phone.ts), so a lookup matches however it was typed.
--
-- The lookup runs on the server with the secret key; no new policy is
-- needed, and the public roles still read nothing.
--
-- Apply 20261211000000_order_steps.sql first, then this, then deploy.

-- Orders ---------------------------------------------------------------------

alter table public.orders
  add column phone text
    check (phone is null or phone ~ '^[1-9][0-9]{9,14}$');

comment on column public.orders.phone is
  'Digits with the country code, e.g. 919812345678. Null for orders placed before tracking.';

-- create_order learns phone. Same body otherwise.
create or replace function public.create_order(p_order jsonb, p_items jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if jsonb_typeof(p_items) is distinct from 'array'
    or jsonb_array_length(p_items) = 0 then
    raise exception 'an order needs at least one line';
  end if;

  insert into public.orders (
    ref, provider, customer_name, phone, town, pincode, needed_by,
    earliest_date, note, subtotal_paise, has_price_on_request, user_id
  ) values (
    p_order ->> 'ref',
    p_order ->> 'provider',
    p_order ->> 'customer_name',
    p_order ->> 'phone',
    p_order ->> 'town',
    p_order ->> 'pincode',
    (p_order ->> 'needed_by')::date,
    (p_order ->> 'earliest_date')::date,
    coalesce(p_order ->> 'note', ''),
    (p_order ->> 'subtotal_paise')::integer,
    (p_order ->> 'has_price_on_request')::boolean,
    (p_order ->> 'user_id')::uuid
  )
  returning id into v_id;

  insert into public.order_items (
    order_id, position, product_id, variant_id, name, variant_label,
    fillings, qty, unit_price_paise, line_total_paise
  )
  select
    v_id,
    (line.n - 1)::smallint,
    line.item ->> 'product_id',
    line.item ->> 'variant_id',
    line.item ->> 'name',
    line.item ->> 'variant_label',
    -- A JSON null (or no key) is SQL null, not the jsonb value 'null'.
    nullif(line.item -> 'fillings', 'null'::jsonb),
    (line.item ->> 'qty')::integer,
    (line.item ->> 'unit_price_paise')::integer,
    (line.item ->> 'line_total_paise')::integer
  from jsonb_array_elements(p_items) with ordinality as line (item, n);

  return v_id;
end;
$$;

-- create or replace keeps grants, but say it again so this file stands alone.
revoke execute on function public.create_order (jsonb, jsonb)
  from public, anon, authenticated;
grant execute on function public.create_order (jsonb, jsonb) to service_role;

-- Profiles: the phone is remembered with the other checkout details -------

alter table public.profiles
  add column phone text not null default ''
    check (phone = '' or phone ~ '^[1-9][0-9]{9,14}$');

grant insert (phone), update (phone) on public.profiles to authenticated;

-- The overview strip: ready and dispatched are open too ------------------

create or replace function public.order_overview(p_today date, p_soon_days integer)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'new', count(*) filter (where status = 'new'),
    'confirmed', count(*) filter (where status = 'confirmed'),
    'ready', count(*) filter (where status = 'ready'),
    'dispatched', count(*) filter (where status = 'dispatched'),
    'delivered', count(*) filter (where status = 'delivered'),
    'cancelled', count(*) filter (where status = 'cancelled'),
    'overdue', count(*) filter (
      where status in ('new', 'confirmed', 'ready', 'dispatched')
        and needed_by < p_today
    ),
    'due_soon', count(*) filter (
      where status in ('new', 'confirmed', 'ready', 'dispatched')
        and needed_by between p_today and p_today + p_soon_days
    ),
    'open_value_paise', coalesce(
      sum(subtotal_paise) filter (
        where status in ('new', 'confirmed', 'ready', 'dispatched')
      ),
      0
    ),
    -- updated_at moves only when the status does (notes are elsewhere).
    'delivered_this_month', count(*) filter (
      where status = 'delivered'
        and (updated_at at time zone 'Asia/Kolkata')::date
          >= date_trunc('month', p_today)::date
    )
  )
  from public.orders;
$$;

revoke execute on function public.order_overview (date, integer)
  from public, anon;
grant execute on function public.order_overview (date, integer)
  to authenticated;
