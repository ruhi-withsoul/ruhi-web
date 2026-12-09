-- Enquiries: weddings and other large orders (50 to 500+ pieces). They are
-- a conversation, not a bag: the customer tells us the occasion, the date,
-- how many and roughly what each should cost, and we reply on WhatsApp with
-- ideas and a quote. Each is saved here before WhatsApp opens, so one that
-- never arrives in the chat can still be found by its ref.
--
-- Access: as with orders. The publishable (anon) key can read and write
-- nothing; only the server, with the secret key, writes enquiries. The team
-- (public.admins) reads every enquiry on the desk (/admin/enquiries),
-- changes only its status and keeps private notes. Customers don't read
-- enquiries yet.
--
-- The allowed values below mirror src/lib/enquiry-options.ts; a value
-- added there needs a migration here.

create type public.enquiry_status as enum (
  'new',       -- sent to WhatsApp; not yet answered by us
  'replied',   -- we have sent ideas or a quote
  'booked',    -- it became an order
  'closed'     -- went elsewhere, or never answered
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  -- Same alphabet as src/features/checkout/ref.ts (no 0, 1, I or O).
  ref text not null unique check (ref ~ '^ENQ-[2-9A-HJ-NP-Z]{4}$'),
  status public.enquiry_status not null default 'new',
  -- Which handoff took it, e.g. 'whatsapp'.
  provider text not null check (char_length(provider) between 1 and 32),
  occasion text not null check (
    occasion in ('wedding', 'engagement', 'baptism', 'housewarming', 'corporate', 'other')
  ),
  -- Null while the date isn't fixed.
  event_date date,
  pieces text not null check (
    pieces in ('50-100', '100-200', '200-350', '350-500', '500+')
  ),
  budget text not null check (
    budget in ('under-100', '100-200', '200-350', '350-500', '500+', 'unsure')
  ),
  packaging text not null check (packaging in ('pouch', 'box', 'unsure')),
  extras text[] not null default '{}' check (
    extras <@ array['tags', 'cards', 'theme', 'venue']::text[]
  ),
  theme text not null default '' check (char_length(theme) <= 60),
  customer_name text not null check (char_length(customer_name) between 1 and 80),
  town text not null check (char_length(town) between 1 and 60),
  pincode text not null check (pincode ~ '^[0-9]{6}$'),
  note text not null default '' check (char_length(note) <= 500),
  -- The signed-in customer, from the verified session; null for a guest.
  user_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.enquiries is
  'Wedding and large-order enquiries. Written only by the server.';

create index enquiries_created_at_idx on public.enquiries (created_at desc);
create index enquiries_status_idx on public.enquiries (status);
create index enquiries_user_id_idx on public.enquiries (user_id, created_at desc);

create trigger enquiries_touch_updated_at
  before update on public.enquiries
  for each row execute function public.touch_updated_at();

alter table public.enquiries enable row level security;

-- Belt and braces: no table rights for the public roles; the team's few
-- are granted below.
revoke all on public.enquiries from anon, authenticated;

-- The desk: the team reads all and sets the status -----------------------

create policy "Admins read every enquiry"
  on public.enquiries for select to authenticated
  using ((select public.is_admin()));

create policy "Admins update enquiries"
  on public.enquiries for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

grant select on public.enquiries to authenticated;
-- The status only: what was asked, and by whom, never changes.
grant update (status) on public.enquiries to authenticated;

-- History and notes, as for orders ----------------------------------------

create table public.enquiry_events (
  id bigint generated always as identity primary key,
  enquiry_id uuid not null references public.enquiries (id) on delete cascade,
  kind public.order_event_kind not null,
  -- The new status, for kind 'status'.
  status public.enquiry_status,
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

comment on table public.enquiry_events is
  'Status changes and private notes, per enquiry. Only the team reads them.';

create index enquiry_events_enquiry_idx
  on public.enquiry_events (enquiry_id, created_at);

alter table public.enquiry_events enable row level security;

create policy "Admins read enquiry history"
  on public.enquiry_events for select to authenticated
  using ((select public.is_admin()));

-- Notes only, as themselves. Status rows come from the trigger below.
create policy "Admins add enquiry notes"
  on public.enquiry_events for insert to authenticated
  with check (
    (select public.is_admin())
    and kind = 'note'
    and actor_id = (select auth.uid())
  );

revoke all on public.enquiry_events from anon, authenticated;
grant select on public.enquiry_events to authenticated;
grant insert (enquiry_id, kind, body) on public.enquiry_events to authenticated;

-- Log every status change, however it was made (site or Table Editor).
create function public.log_enquiry_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.enquiry_events (enquiry_id, kind, status, actor_id)
  values (new.id, 'status', new.status, auth.uid());
  return new;
end;
$$;

revoke execute on function public.log_enquiry_status ()
  from public, anon, authenticated;

create trigger enquiries_log_status
  after update of status on public.enquiries
  for each row
  when (old.status is distinct from new.status)
  execute function public.log_enquiry_status();

-- Tab counts, in one round trip. security invoker: row level security
-- applies, so only the team counts anything.
create function public.enquiry_counts()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'new', count(*) filter (where status = 'new'),
    'replied', count(*) filter (where status = 'replied'),
    'booked', count(*) filter (where status = 'booked'),
    'closed', count(*) filter (where status = 'closed')
  )
  from public.enquiries;
$$;

revoke execute on function public.enquiry_counts () from public, anon;
grant execute on function public.enquiry_counts () to authenticated;
