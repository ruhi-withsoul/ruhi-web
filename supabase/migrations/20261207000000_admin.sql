-- The orders desk (/admin). A few accounts belong to the Ruhi team; they
-- can read every order, change its status and keep private notes. Every
-- rule is here in the database: the app asks as the signed-in person and
-- row level security decides, exactly as for a customer.
--
-- To add someone (SQL editor, once they have signed in on the site):
--   insert into public.admins (user_id, name)
--   select id, 'Nithin' from auth.users where email = 'them@example.com';
-- To remove them: delete from public.admins where name = 'Nithin';

-- The team ----------------------------------------------------------------

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- Shown in an order's history: "Confirmed by Nithin".
  name text not null check (char_length(name) between 1 and 40),
  created_at timestamptz not null default now()
);

comment on table public.admins is
  'Accounts that can use the orders desk. Added by hand in the SQL editor.';

alter table public.admins enable row level security;

-- True when the signed-in account is on the team. security definer so it
-- can read admins without that table's own policy calling it again.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_admin () from public, anon;
grant execute on function public.is_admin () to authenticated;

-- The team can see who is on it (names in the history); nobody can change
-- it from the site.
create policy "Admins read the team"
  on public.admins for select to authenticated
  using ((select public.is_admin()));

revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;

-- The first admin: the shop's own account. Only if it has signed in on the
-- site already (auth.users has it); otherwise sign in, then run this again.
insert into public.admins (user_id, name)
select id, 'Ruhi' from auth.users where email = 'ruhi.withsoul@gmail.com'
on conflict (user_id) do nothing;

-- Orders: the team reads all and sets the status ---------------------------

-- Policies of one kind are OR-ed: a customer still sees only their own.
create policy "Admins read every order"
  on public.orders for select to authenticated
  using ((select public.is_admin()));

create policy "Admins read every order line"
  on public.order_items for select to authenticated
  using ((select public.is_admin()));

create policy "Admins update orders"
  on public.orders for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

-- The status only: what was ordered, and by whom, never changes.
grant update (status) on public.orders to authenticated;

-- History and notes --------------------------------------------------------

create type public.order_event_kind as enum ('status', 'note');

-- One row per status change (written by a trigger) or private note (written
-- by the team). Notes live here, not on orders, because a customer can read
-- every column of their own order.
create table public.order_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  kind public.order_event_kind not null,
  -- The new status, for kind 'status'.
  status public.order_status,
  -- The note, for kind 'note'.
  body text check (char_length(body) between 1 and 1000),
  -- Who did it. Null when changed outside the site (Supabase's editor).
  actor_id uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  check (
    (kind = 'status' and status is not null and body is null)
    or (kind = 'note' and body is not null and status is null)
  )
);

comment on table public.order_events is
  'Status changes and private notes, per order. Only the team reads them.';

create index order_events_order_idx on public.order_events (order_id, created_at);

alter table public.order_events enable row level security;

create policy "Admins read order history"
  on public.order_events for select to authenticated
  using ((select public.is_admin()));

-- Notes only, as themselves. Status rows come from the trigger below.
create policy "Admins add notes"
  on public.order_events for insert to authenticated
  with check (
    (select public.is_admin())
    and kind = 'note'
    and actor_id = (select auth.uid())
  );

revoke all on public.order_events from anon, authenticated;
grant select on public.order_events to authenticated;
grant insert (order_id, kind, body) on public.order_events to authenticated;

-- Log every status change, however it was made (site or Table Editor).
-- security definer: the team can't insert status rows themselves.
create function public.log_order_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.order_events (order_id, kind, status, actor_id)
  values (new.id, 'status', new.status, auth.uid());
  return new;
end;
$$;

revoke execute on function public.log_order_status ()
  from public, anon, authenticated;

create trigger orders_log_status
  after update of status on public.orders
  for each row
  when (old.status is distinct from new.status)
  execute function public.log_order_status();

-- The overview strip -------------------------------------------------------

-- Counts for the desk's overview, in one round trip. security invoker, so
-- row level security applies: the team counts every order, anyone else
-- only their own. Today and the "due soon" window come from the app, so the
-- desk and the database agree on dates (India time).
create function public.order_overview(p_today date, p_soon_days integer)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'new', count(*) filter (where status = 'new'),
    'confirmed', count(*) filter (where status = 'confirmed'),
    'delivered', count(*) filter (where status = 'delivered'),
    'cancelled', count(*) filter (where status = 'cancelled'),
    'overdue', count(*) filter (
      where status in ('new', 'confirmed') and needed_by < p_today
    ),
    'due_soon', count(*) filter (
      where status in ('new', 'confirmed')
        and needed_by between p_today and p_today + p_soon_days
    ),
    'open_value_paise', coalesce(
      sum(subtotal_paise) filter (where status in ('new', 'confirmed')), 0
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
