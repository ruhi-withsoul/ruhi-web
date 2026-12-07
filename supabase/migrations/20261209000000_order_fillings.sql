-- Fill your own: a line can be a pouch or box whose fillings the customer
-- chose. The fillings are a snapshot like the line's name and price, so a
-- saved order still says what went in after the catalogue changes.
--
-- [{ "id": "<CMS id>", "name": "Roasted cashews", "qty": 2,
--    "unit_price_paise": 9000 }, ...]   or null for any other line.
--
-- Additive: older code ignores the column, and create_order ignores a
-- missing "fillings" key. Apply before deploying the code that reads it.

alter table public.order_items
  add column fillings jsonb
    check (
      fillings is null
      or (jsonb_typeof(fillings) = 'array' and jsonb_array_length(fillings) > 0)
    );

comment on column public.order_items.fillings is
  'What went in a fill-your-own line: [{id, name, qty, unit_price_paise}]. Null for other lines.';

-- create_order learns fillings. Same body otherwise.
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
    ref, provider, customer_name, town, pincode, needed_by,
    earliest_date, note, subtotal_paise, has_price_on_request, user_id
  ) values (
    p_order ->> 'ref',
    p_order ->> 'provider',
    p_order ->> 'customer_name',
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
