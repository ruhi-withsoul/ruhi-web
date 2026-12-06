-- Orders: every checkout is saved here before the customer is sent to
-- WhatsApp, so an order that never arrives in the chat can still be found
-- by its ref. Lines are a snapshot of what was ordered at the price then.
--
-- Access: row level security is on with no policies, so the publishable
-- (anon) key can read and write nothing. Only the server, with the secret
-- key, writes orders, through create_order(). Accounts (a later migration)
-- add a policy letting a signed-in customer read their own orders.

create type public.order_status as enum (
  'new',        -- sent to WhatsApp; not yet confirmed by us
  'confirmed',
  'cancelled',
  'delivered'
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  -- Same alphabet as src/features/checkout/ref.ts (no 0, 1, I or O).
  ref text not null unique check (ref ~ '^RUHI-[2-9A-HJ-NP-Z]{4}$'),
  status public.order_status not null default 'new',
  -- Which checkout provider took the order, e.g. 'whatsapp'.
  provider text not null check (char_length(provider) between 1 and 32),
  customer_name text not null check (char_length(customer_name) between 1 and 80),
  town text not null check (char_length(town) between 1 and 60),
  pincode text not null check (pincode ~ '^[0-9]{6}$'),
  needed_by date not null,
  -- The first date we could have everything ready, when ordered.
  earliest_date date not null,
  note text not null default '' check (char_length(note) <= 300),
  -- Money is integer paise, as in the app.
  subtotal_paise integer not null check (subtotal_paise >= 0),
  has_price_on_request boolean not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.orders is
  'One row per checkout. Written only by the server (create_order).';

create index orders_created_at_idx on public.orders (created_at desc);
create index orders_status_idx on public.orders (status);

create table public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  -- Bag order, from 0.
  position smallint not null check (position >= 0),
  -- CMS ids, kept to link back to the product; names are the snapshot.
  product_id text not null,
  variant_id text,
  name text not null,
  variant_label text,
  qty integer not null check (qty > 0),
  -- Null for price on request.
  unit_price_paise integer check (unit_price_paise >= 0),
  line_total_paise integer check (line_total_paise >= 0),
  unique (order_id, position)
);

comment on table public.order_items is
  'The lines of an order, as priced when it was placed.';

-- Keep updated_at honest when we change a status by hand or by code.
create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger orders_touch_updated_at
  before update on public.orders
  for each row execute function public.touch_updated_at();

alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Belt and braces: no table rights for the public roles either.
revoke all on public.orders, public.order_items from anon, authenticated;

-- Saves an order and its lines in one transaction: both or neither.
-- A duplicate ref raises unique_violation (23505); the app retries with a
-- new one.
create function public.create_order(p_order jsonb, p_items jsonb)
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
    earliest_date, note, subtotal_paise, has_price_on_request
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
    (p_order ->> 'has_price_on_request')::boolean
  )
  returning id into v_id;

  insert into public.order_items (
    order_id, position, product_id, variant_id, name, variant_label,
    qty, unit_price_paise, line_total_paise
  )
  select
    v_id,
    (line.n - 1)::smallint,
    line.item ->> 'product_id',
    line.item ->> 'variant_id',
    line.item ->> 'name',
    line.item ->> 'variant_label',
    (line.item ->> 'qty')::integer,
    (line.item ->> 'unit_price_paise')::integer,
    (line.item ->> 'line_total_paise')::integer
  from jsonb_array_elements(p_items) with ordinality as line (item, n);

  return v_id;
end;
$$;

revoke execute on function public.create_order (jsonb, jsonb)
  from public, anon, authenticated;
grant execute on function public.create_order (jsonb, jsonb) to service_role;

revoke execute on function public.touch_updated_at ()
  from public, anon, authenticated;
