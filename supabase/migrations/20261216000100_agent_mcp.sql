-- MCP support: search and "what's new" for agents, plus a whoami check.
-- Same pattern as the v1 API: every function verifies the agent key hash first.

-- Who is this agent acting for? Used to validate a key up front.
create or replace function public.agent_whoami(p_key_hash text)
returns table (username text, role public.app_role, key_name text)
language plpgsql security definer set search_path = '' as $$
declare v_user uuid;
begin
  v_user := public.agent_key_owner(p_key_hash);
  if v_user is null then
    raise exception 'invalid agent key' using errcode = '28000';
  end if;
  return query
    select p.username, p.role, k.name
    from public.profiles p
    join public.agent_api_keys k on k.user_id = p.id and k.key_hash = p_key_hash
    where p.id = v_user;
end; $$;

-- Full-text search over published skills (name, summary, tags, content).
create or replace function public.agent_search_skills(
  p_key_hash text, p_query text default '', p_category text default null, p_limit int default 10)
returns table (slug text, name text, summary text, category text, tags text[], version text, updated_at timestamptz, rank real)
language plpgsql security definer set search_path = '' as $$
declare q tsquery;
begin
  if public.agent_key_owner(p_key_hash) is null then
    raise exception 'invalid agent key' using errcode = '28000';
  end if;
  p_limit := least(greatest(coalesce(p_limit, 10), 1), 50);
  if coalesce(trim(p_query), '') <> '' then
    q := websearch_to_tsquery('english', p_query);
  end if;
  return query
    select s.slug, s.name, s.summary, s.category, s.tags, s.version, s.updated_at,
           case when q is null then 0::real else ts_rank(d.doc, q) end as rank
    from public.agent_skills s
    cross join lateral (
      select setweight(to_tsvector('english', s.name), 'A')
          || setweight(to_tsvector('english', s.summary || ' ' || array_to_string(s.tags, ' ')), 'B')
          || setweight(to_tsvector('english', s.content), 'C') as doc
    ) d
    where s.status = 'published'
      and (p_category is null or s.category = p_category)
      and (q is null or d.doc @@ q
           or s.name ilike '%' || p_query || '%' or s.slug ilike '%' || p_query || '%')
    order by rank desc, s.name
    limit p_limit;
end; $$;

-- Skills added or updated since a point in time, newest first.
create or replace function public.agent_list_new_skills(
  p_key_hash text, p_since timestamptz default now() - interval '30 days', p_limit int default 20)
returns table (slug text, name text, summary text, category text, tags text[], version text, updated_at timestamptz)
language plpgsql security definer set search_path = '' as $$
begin
  if public.agent_key_owner(p_key_hash) is null then
    raise exception 'invalid agent key' using errcode = '28000';
  end if;
  return query
    select s.slug, s.name, s.summary, s.category, s.tags, s.version, s.updated_at
    from public.agent_skills s
    where s.status = 'published' and s.updated_at >= coalesce(p_since, now() - interval '30 days')
    order by s.updated_at desc
    limit least(greatest(coalesce(p_limit, 20), 1), 50);
end; $$;

revoke execute on function public.agent_whoami(text) from public;
revoke execute on function public.agent_search_skills(text, text, text, int) from public;
revoke execute on function public.agent_list_new_skills(text, timestamptz, int) from public;
grant execute on function public.agent_whoami(text) to anon, authenticated;
grant execute on function public.agent_search_skills(text, text, text, int) to anon, authenticated;
grant execute on function public.agent_list_new_skills(text, timestamptz, int) to anon, authenticated;
