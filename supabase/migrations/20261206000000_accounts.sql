-- Accounts are optional. A guest order has no user_id; an order placed
-- while signed in has one, and that customer (only) can read it.
-- Users live in auth.users (Supabase Auth); profiles hold what checkout
-- needs, so a signed-in customer finds their details filled in.

-- Profiles ------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  -- Same limits as the checkout form (src/features/checkout/details.ts).
  name text not null default '' check (char_length(name) <= 80),
  town text not null default '' check (char_length(town) <= 60),
  pincode text not null default '' check (pincode = '' or pincode ~ '^[0-9]{6}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is
  'Saved checkout details, one row per account. The customer reads and writes their own.';

create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

alter table public.profiles enable row level security;

-- (select auth.uid()) runs once per query, not once per row.
create policy "Customers read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Customers create their own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "Customers update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Only the details are writable; timestamps are the database's.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, name, town, pincode), update (name, town, pincode)
  on public.profiles to authenticated;

-- Orders belong to an account when placed signed in ---------------------------

alter table public.orders
  add column user_id uuid references auth.users (id) on delete set null;

create index orders_user_id_idx on public.orders (user_id, created_at desc);

-- Read only: orders are still written only by the server (create_order).
grant select on public.orders, public.order_items to authenticated;

create policy "Customers read their own orders"
  on public.orders for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Customers read the lines of their own orders"
  on public.order_items for select to authenticated
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and o.user_id = (select auth.uid())
    )
  );

-- create_order learns user_id. The server sets it from the verified session,
-- never from what the browser sent. Same body otherwise.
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

-- create or replace keeps grants, but say it again so this file stands alone.
revoke execute on function public.create_order (jsonb, jsonb)
  from public, anon, authenticated;
grant execute on function public.create_order (jsonb, jsonb) to service_role;
