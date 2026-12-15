-- Black Innovation Collective: foundation schema
-- Roles, profiles, invite-only sign-up, and an audit log.
-- All access rules live in the database (row level security), so they hold
-- no matter which client talks to Supabase.

-- ---------------------------------------------------------------------------
-- Roles. Order matters: each role includes everything the ones before it can do.
-- Visitors (signed out) have no row and no role.
-- ---------------------------------------------------------------------------
create type public.app_role as enum ('member', 'contributor', 'moderator', 'admin');

-- ---------------------------------------------------------------------------
-- Profiles: one per signed-up user
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique
    check (username ~ '^[a-z0-9_]{3,30}$'),
  display_name text not null default '' check (char_length(display_name) <= 80),
  bio text not null default '' check (char_length(bio) <= 1000),
  avatar_url text check (avatar_url is null or avatar_url ~ '^https://'),
  role public.app_role not null default 'member',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Invites: sign-up is invite-only
-- ---------------------------------------------------------------------------
create table public.invites (
  code text primary key default encode(extensions.gen_random_bytes(9), 'hex'),
  role public.app_role not null default 'member',
  note text not null default '' check (char_length(note) <= 200),
  max_uses int not null default 1 check (max_uses between 1 and 500),
  uses int not null default 0,
  expires_at timestamptz not null default now() + interval '14 days',
  revoked boolean not null default false,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Audit log: who changed what (role changes, invites)
-- ---------------------------------------------------------------------------
create table public.audit_log (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  target_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.current_app_role()
returns public.app_role
language sql stable security definer set search_path = ''
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- True when the signed-in user has at least the given role.
create or replace function public.has_role(min_role public.app_role)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select coalesce(public.current_app_role() >= min_role, false);
$$;

-- Lets the sign-up page check a code before creating an account.
create or replace function public.invite_is_valid(invite_code text)
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.invites
    where code = invite_code and not revoked
      and uses < max_uses and expires_at > now()
  );
$$;

-- ---------------------------------------------------------------------------
-- New user: require a valid invite (the very first user becomes admin),
-- then create the profile.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
declare
  v_code text := new.raw_user_meta_data ->> 'invite_code';
  v_username text := lower(coalesce(new.raw_user_meta_data ->> 'username', ''));
  v_invite public.invites%rowtype;
  v_role public.app_role;
begin
  if not exists (select 1 from public.profiles) then
    v_role := 'admin';  -- bootstrap: the founder
  else
    select * into v_invite from public.invites
      where code = v_code
      for update;
    if not found or v_invite.revoked or v_invite.uses >= v_invite.max_uses
       or v_invite.expires_at <= now() then
      raise exception 'A valid invite code is required to join.'
        using errcode = 'P0001';
    end if;
    update public.invites set uses = uses + 1 where code = v_code;
    v_role := v_invite.role;
  end if;

  if v_username !~ '^[a-z0-9_]{3,30}$' then
    v_username := 'member_' || substr(replace(new.id::text, '-', ''), 1, 10);
  end if;
  if exists (select 1 from public.profiles where username = v_username) then
    v_username := left(v_username, 23) || '_' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;

  insert into public.profiles (id, username, display_name, role)
  values (
    new.id,
    v_username,
    left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 80),
    v_role
  );

  insert into public.audit_log (actor_id, action, target_id, details)
  values (new.id, 'user.joined', new.id,
          jsonb_build_object('invite_code', v_code, 'role', v_role));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Admin-only: change someone's role (logged)
-- ---------------------------------------------------------------------------
create or replace function public.set_user_role(target uuid, new_role public.app_role)
returns void
language plpgsql security definer set search_path = ''
as $$
declare
  v_old public.app_role;
begin
  if not public.has_role('admin') then
    raise exception 'Only admins can change roles.' using errcode = '42501';
  end if;
  if target = auth.uid() and new_role <> 'admin' then
    raise exception 'Admins cannot demote themselves.' using errcode = '42501';
  end if;
  select role into v_old from public.profiles where id = target;
  if not found then
    raise exception 'No such member.';
  end if;
  update public.profiles set role = new_role, updated_at = now() where id = target;
  insert into public.audit_log (actor_id, action, target_id, details)
  values (auth.uid(), 'role.changed', target,
          jsonb_build_object('from', v_old, 'to', new_role));
end;
$$;

-- Log invite creation and revocation
create or replace function public.log_invite_change()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.audit_log (actor_id, action, details)
  values (auth.uid(),
          case when tg_op = 'INSERT' then 'invite.created' else 'invite.updated' end,
          jsonb_build_object('code', new.code, 'role', new.role, 'revoked', new.revoked));
  return new;
end;
$$;

create trigger on_invite_change
  after insert or update of revoked on public.invites
  for each row execute function public.log_invite_change();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.invites enable row level security;
alter table public.audit_log enable row level security;

-- Profiles: any signed-in member can see other members.
create policy "members can view profiles" on public.profiles
  for select to authenticated using (true);

-- Members edit only their own profile, and only these columns (never role).
create policy "members can edit own profile" on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
revoke update on public.profiles from authenticated, anon;
grant update (username, display_name, bio, avatar_url, updated_at)
  on public.profiles to authenticated;
revoke insert, delete on public.profiles from authenticated, anon;

-- Invites: moderators and admins manage them; moderators may only invite members.
create policy "moderators can view invites" on public.invites
  for select to authenticated using ((select public.has_role('moderator')));
create policy "moderators can create invites" on public.invites
  for insert to authenticated
  with check (
    (select public.has_role('moderator'))
    and created_by = (select auth.uid())
    and (role = 'member' or (select public.has_role('admin')))
  );
create policy "moderators can revoke invites" on public.invites
  for update to authenticated
  using ((select public.has_role('moderator')))
  with check ((select public.has_role('moderator')));
revoke update on public.invites from authenticated, anon;
grant update (revoked) on public.invites to authenticated;
revoke all on public.invites from anon;

-- Audit log: admins can read; nobody writes directly.
create policy "admins can read audit log" on public.audit_log
  for select to authenticated using ((select public.has_role('admin')));
revoke insert, update, delete on public.audit_log from authenticated, anon;

-- Function access
revoke execute on function public.set_user_role(uuid, public.app_role) from public, anon;
grant execute on function public.set_user_role(uuid, public.app_role) to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.log_invite_change() from public, anon, authenticated;
grant execute on function public.invite_is_valid(text) to anon, authenticated;
