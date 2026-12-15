-- Events: members submit links to tech events.
-- Contributors and above publish straight away; members' submissions wait
-- for a moderator. Approved events are public so visitors can find them.

create type public.event_status as enum ('pending', 'approved', 'rejected');

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 120),
  url text not null check (url ~ '^https://[^\s]+$' and char_length(url) <= 500),
  description text not null default '' check (char_length(description) <= 500),
  starts_local timestamp not null,          -- wall-clock time where the event happens
  ends_local timestamp,
  timezone text not null default 'America/New_York',
  starts_at timestamptz not null,           -- set by trigger from starts_local + timezone
  ends_at timestamptz,
  is_online boolean not null default false,
  location text not null default '' check (char_length(location) <= 120),
  tags text[] not null default '{}' check (cardinality(tags) <= 6),
  status public.event_status not null default 'pending',
  submitted_by uuid references public.profiles (id) on delete set null,
  moderated_by uuid references public.profiles (id) on delete set null,
  moderated_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_local is null or ends_local >= starts_local),
  check (is_online or char_length(location) > 0)
);
create index events_upcoming on public.events (status, starts_at);

-- Normalize and enforce who can set what.
create or replace function public.events_before_write()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  is_mod boolean := public.has_role('moderator');
  is_contrib boolean := public.has_role('contributor');
begin
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = new.timezone) then
    raise exception 'Unknown time zone.';
  end if;
  new.starts_at := new.starts_local at time zone new.timezone;
  new.ends_at := case when new.ends_local is null then null else new.ends_local at time zone new.timezone end;
  new.tags := (select coalesce(array_agg(distinct t), '{}') from
               (select lower(regexp_replace(trim(x), '[^a-zA-Z0-9-]', '', 'g')) t from unnest(new.tags) x) s
               where t <> '' and char_length(t) <= 24);
  new.updated_at := now();

  if tg_op = 'INSERT' then
    new.submitted_by := auth.uid();
    new.status := case when is_contrib then 'approved'::public.event_status else 'pending' end;
    new.moderated_by := null; new.moderated_at := null;
  else
    new.submitted_by := old.submitted_by;
    if is_mod then
      if new.status is distinct from old.status then
        new.moderated_by := auth.uid(); new.moderated_at := now();
      end if;
    else
      new.moderated_by := old.moderated_by; new.moderated_at := old.moderated_at;
      -- Authors can't approve their own events. A member's edit goes back to review.
      new.status := case when is_contrib then old.status else 'pending'::public.event_status end;
    end if;
  end if;
  return new;
end; $$;
revoke execute on function public.events_before_write() from public, anon, authenticated;

create trigger events_before_write before insert or update on public.events
  for each row execute function public.events_before_write();

alter table public.events enable row level security;

create policy "anyone sees approved events" on public.events
  for select to anon using (status = 'approved');
create policy "members see approved, own and (mods) all events" on public.events
  for select to authenticated using (
    status = 'approved' or submitted_by = (select auth.uid()) or (select public.has_role('moderator'))
  );
create policy "members submit events" on public.events
  for insert to authenticated with check ((select public.has_role('member')));
create policy "authors and moderators edit events" on public.events
  for update to authenticated
  using (submitted_by = (select auth.uid()) or (select public.has_role('moderator')))
  with check (submitted_by = (select auth.uid()) or (select public.has_role('moderator')));
create policy "authors and moderators delete events" on public.events
  for delete to authenticated
  using (submitted_by = (select auth.uid()) or (select public.has_role('moderator')));

revoke all on public.events from anon;
grant select on public.events to anon;
revoke insert, update on public.events from authenticated;
grant insert (title, url, description, starts_local, ends_local, timezone, is_online, location, tags)
  on public.events to authenticated;
grant update (title, url, description, starts_local, ends_local, timezone, is_online, location, tags, status)
  on public.events to authenticated;
