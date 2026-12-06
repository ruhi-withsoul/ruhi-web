-- The team page (/admin/team). Owners invite and remove admins from the
-- site instead of the SQL editor. Staff work the orders desk and can see
-- who is on the team, nothing more. As before, every rule is here: the app
-- calls these functions as the signed-in person and they check.
--
-- An invite is by email. If that email has signed in on the site before,
-- they join at once; otherwise the invite waits until they sign in with it
-- (verified) and open /admin (claim_admin_invite).
--
-- Owners can't be removed from the site, so the shop can't be locked out
-- of its own desk. To make or unmake an owner (SQL editor):
--   update public.admins set role = 'owner' where name = 'Nithin';

-- Roles ---------------------------------------------------------------------

create type public.admin_role as enum ('owner', 'staff');

alter table public.admins
  add column role public.admin_role not null default 'staff',
  add column invited_by uuid references auth.users (id) on delete set null;

-- Everyone added so far was added by hand, by whoever runs the shop.
update public.admins set role = 'owner';

create function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins
    where user_id = (select auth.uid()) and role = 'owner'
  );
$$;

revoke execute on function public.is_owner () from public, anon;
grant execute on function public.is_owner () to authenticated;

-- Invites -------------------------------------------------------------------

create table public.admin_invites (
  -- Lowercased by invite_admin, so one invite per address.
  email text primary key check (email = lower(email) and email like '%_@_%'),
  name text not null check (char_length(name) between 1 and 40),
  invited_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

comment on table public.admin_invites is
  'Emails invited to the team that have not signed in yet. Written only through invite_admin.';

alter table public.admin_invites enable row level security;

create policy "Admins read invites"
  on public.admin_invites for select to authenticated
  using ((select public.is_admin()));

-- Read only from the site; writes go through the functions below.
revoke all on public.admin_invites from anon, authenticated;
grant select on public.admin_invites to authenticated;

-- The team, with emails -----------------------------------------------------

-- admins can't read auth.users, so this joins in the emails for them.
-- Everyone on the team sees it; anyone else gets nothing.
create function public.admin_team()
returns table (
  user_id uuid,
  name text,
  role public.admin_role,
  email text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select a.user_id, a.name, a.role, u.email::text, a.created_at
  from public.admins a
  join auth.users u on u.id = a.user_id
  where (select public.is_admin())
  order by a.role, a.created_at;
$$;

revoke execute on function public.admin_team () from public, anon;
grant execute on function public.admin_team () to authenticated;

-- Changing the team (owners only) ---------------------------------------------

-- Invite someone as staff. Returns what happened:
--   'added'    they had signed in before and are on the team now
--   'invited'  they join when they first sign in with this email
--   'already'  that email is on the team already
--   'denied'   the caller is not an owner
create function public.invite_admin(p_email text, p_name text)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_email text := lower(trim(p_email));
  v_name text := trim(p_name);
  v_user uuid;
begin
  if not public.is_owner() then
    return 'denied';
  end if;

  select id into v_user from auth.users
  where lower(email) = v_email and email_confirmed_at is not null
  limit 1;

  if v_user is not null then
    if exists (select 1 from public.admins where user_id = v_user) then
      return 'already';
    end if;
    insert into public.admins (user_id, name, role, invited_by)
    values (v_user, v_name, 'staff', auth.uid());
    delete from public.admin_invites where email = v_email;
    return 'added';
  end if;

  insert into public.admin_invites (email, name, invited_by)
  values (v_email, v_name, auth.uid())
  on conflict (email) do update
    set name = excluded.name,
        invited_by = excluded.invited_by,
        created_at = now();
  return 'invited';
end;
$$;

-- Take someone off the team. Staff only, never yourself. True if removed.
create function public.remove_admin(p_user_id uuid)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  if not public.is_owner() or p_user_id = auth.uid() then
    return false;
  end if;
  delete from public.admins where user_id = p_user_id and role = 'staff';
  get diagnostics v_count = row_count;
  return v_count > 0;
end;
$$;

-- Withdraw an invite nobody has used yet. True if there was one.
create function public.cancel_admin_invite(p_email text)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  if not public.is_owner() then
    return false;
  end if;
  delete from public.admin_invites where email = lower(trim(p_email));
  get diagnostics v_count = row_count;
  return v_count > 0;
end;
$$;

-- Joining ---------------------------------------------------------------------

-- The signed-in person takes up an invite for their own, verified email.
-- True if they are on the team now.
create function public.claim_admin_invite()
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_invite public.admin_invites;
begin
  select lower(email) into v_email from auth.users
  where id = auth.uid() and email_confirmed_at is not null;
  if v_email is null then
    return false;
  end if;

  delete from public.admin_invites where email = v_email
  returning * into v_invite;
  if v_invite.email is null then
    return false;
  end if;

  insert into public.admins (user_id, name, role, invited_by)
  values (auth.uid(), v_invite.name, 'staff', v_invite.invited_by)
  on conflict (user_id) do nothing;
  return true;
end;
$$;

revoke execute on function
  public.invite_admin (text, text),
  public.remove_admin (uuid),
  public.cancel_admin_invite (text),
  public.claim_admin_invite ()
  from public, anon;
grant execute on function
  public.invite_admin (text, text),
  public.remove_admin (uuid),
  public.cancel_admin_invite (text),
  public.claim_admin_invite ()
  to authenticated;

comment on table public.admins is
  'The Ruhi team. Owners invite and remove staff at /admin/team; owners are changed in the SQL editor.';
