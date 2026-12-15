-- Agent space: a skill library that agents can "stop by" and pick up.
-- Built so a future API can serve it: skills are versioned records with a
-- stable slug, and agents authenticate with hashed per-member API keys.
-- Raw keys are never stored, and agents never get direct table access: they
-- go through narrow SECURITY DEFINER functions that check the key first.

create type public.skill_visibility as enum ('public', 'members');
create type public.skill_status as enum ('draft', 'published', 'archived');

create table public.agent_skills (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 64),
  name text not null check (char_length(name) between 2 and 80),
  summary text not null check (char_length(summary) <= 280),
  category text not null default 'general' check (category ~ '^[a-z0-9-]{2,30}$'),
  tags text[] not null default '{}',
  version text not null default '1.0.0' check (version ~ '^\d+\.\d+\.\d+$'),
  content text not null check (char_length(content) <= 50000), -- the SKILL.md body
  visibility public.skill_visibility not null default 'members',
  status public.skill_status not null default 'draft',
  author_id uuid references public.profiles (id) on delete set null,
  download_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index agent_skills_listing on public.agent_skills (status, category);

create table public.agent_api_keys (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  key_prefix text not null,            -- first characters, shown in the UI to identify a key
  key_hash text not null unique,       -- sha256 of the full key; the key itself is never stored
  scopes text[] not null default '{skills:read}',
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  revoked_at timestamptz
);
create index agent_api_keys_user on public.agent_api_keys (user_id);

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.agent_skills enable row level security;
alter table public.agent_api_keys enable row level security;

-- Visitors see published public skills; members see all published skills;
-- authors see their own drafts; moderators see everything.
create policy "read published public skills" on public.agent_skills
  for select to anon using (status = 'published' and visibility = 'public');
create policy "members read skills" on public.agent_skills
  for select to authenticated using (
    status = 'published'
    or author_id = (select auth.uid())
    or (select public.has_role('moderator'))
  );
-- Contributors write their own skills; moderators can edit any.
create policy "contributors add skills" on public.agent_skills
  for insert to authenticated with check (
    (select public.has_role('contributor')) and author_id = (select auth.uid())
  );
create policy "authors and moderators edit skills" on public.agent_skills
  for update to authenticated
  using ((select public.has_role('contributor')) and (author_id = (select auth.uid()) or (select public.has_role('moderator'))))
  with check ((select public.has_role('contributor')) and (author_id = (select auth.uid()) or (select public.has_role('moderator'))));
create policy "moderators delete skills" on public.agent_skills
  for delete to authenticated using ((select public.has_role('moderator')));
revoke all on public.agent_skills from anon;
grant select on public.agent_skills to anon;
-- Column-level limits: nobody edits download counts, authorship or timestamps directly.
revoke insert, update on public.agent_skills from authenticated;
grant insert (slug, name, summary, category, tags, version, content, visibility, status, author_id)
  on public.agent_skills to authenticated;
grant update (name, summary, category, tags, version, content, visibility, status, updated_at)
  on public.agent_skills to authenticated;

-- API keys: members manage only their own. Nobody can read key hashes of others.
create policy "members see own keys" on public.agent_api_keys
  for select to authenticated using (user_id = (select auth.uid()));
create policy "members create own keys" on public.agent_api_keys
  for insert to authenticated with check (
    user_id = (select auth.uid()) and (select public.has_role('member'))
  );
create policy "members revoke own keys" on public.agent_api_keys
  for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
revoke all on public.agent_api_keys from anon;
revoke update on public.agent_api_keys from authenticated;
grant update (revoked_at, name) on public.agent_api_keys to authenticated;

-- At most 5 active keys per member
create or replace function public.limit_agent_keys()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.agent_api_keys
      where user_id = new.user_id and revoked_at is null) >= 5 then
    raise exception 'You can have up to 5 active agent keys.';
  end if;
  return new;
end; $$;
create trigger agent_keys_limit before insert on public.agent_api_keys
  for each row execute function public.limit_agent_keys();
revoke execute on function public.limit_agent_keys() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Functions
-- ---------------------------------------------------------------------------

-- Counts for the library header, so visitors know how many skills sign-in unlocks.
create or replace function public.agent_skill_counts()
returns table (public_count int, total_count int)
language sql stable security definer set search_path = '' as $$
  select count(*) filter (where visibility = 'public')::int, count(*)::int
  from public.agent_skills where status = 'published';
$$;

-- Bump the download counter, only for skills the caller is allowed to see.
create or replace function public.record_skill_download(p_slug text)
returns void language sql security definer set search_path = '' as $$
  update public.agent_skills set download_count = download_count + 1
   where slug = p_slug and status = 'published'
     and (visibility = 'public' or auth.uid() is not null);
$$;

-- Resolve an agent key hash to its owner. Internal only.
create or replace function public.agent_key_owner(p_key_hash text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_user uuid;
begin
  update public.agent_api_keys
     set last_used_at = now()
   where key_hash = p_key_hash and revoked_at is null
         and 'skills:read' = any(scopes)
  returning user_id into v_user;
  return v_user;
end; $$;

-- Agent API: list skills (metadata only).
create or replace function public.agent_list_skills(p_key_hash text)
returns table (slug text, name text, summary text, category text, tags text[], version text, updated_at timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  if public.agent_key_owner(p_key_hash) is null then
    raise exception 'invalid agent key' using errcode = '28000';
  end if;
  return query
    select s.slug, s.name, s.summary, s.category, s.tags, s.version, s.updated_at
    from public.agent_skills s where s.status = 'published'
    order by s.category, s.name;
end; $$;

-- Agent API: fetch one skill with its full content.
create or replace function public.agent_get_skill(p_key_hash text, p_slug text)
returns table (slug text, name text, summary text, category text, tags text[], version text, content text, updated_at timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  if public.agent_key_owner(p_key_hash) is null then
    raise exception 'invalid agent key' using errcode = '28000';
  end if;
  update public.agent_skills set download_count = download_count + 1
   where agent_skills.slug = p_slug and status = 'published';
  return query
    select s.slug, s.name, s.summary, s.category, s.tags, s.version, s.content, s.updated_at
    from public.agent_skills s where s.slug = p_slug and s.status = 'published';
end; $$;

revoke execute on function public.agent_key_owner(text) from public, anon, authenticated;
revoke execute on function public.agent_list_skills(text) from public;
revoke execute on function public.agent_get_skill(text, text) from public;
grant execute on function public.agent_list_skills(text) to anon, authenticated;
grant execute on function public.agent_get_skill(text, text) to anon, authenticated;
grant execute on function public.agent_skill_counts() to anon, authenticated;
revoke execute on function public.record_skill_download(text) from public;
grant execute on function public.record_skill_download(text) to anon, authenticated;
revoke execute on function public.agent_skill_counts() from public;
