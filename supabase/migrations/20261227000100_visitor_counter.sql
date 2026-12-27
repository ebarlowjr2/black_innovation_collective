-- Site visitor counter: one row per browser, holding only a random id and counts.
-- No IP address, user agent, page history or account is stored.

create table public.site_visitors (
  id uuid primary key,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  views bigint not null default 1 check (views > 0)
);

-- No policies on purpose: the table is only reachable through the functions below.
alter table public.site_visitors enable row level security;
revoke all on public.site_visitors from anon, authenticated;

create or replace function public.site_visit_totals()
returns table (visitors bigint, views bigint)
language sql stable security definer set search_path = '' as $$
  select count(*), coalesce(sum(v.views), 0)::bigint from public.site_visitors v
$$;
revoke execute on function public.site_visit_totals() from public;
grant execute on function public.site_visit_totals() to anon, authenticated;

create or replace function public.record_site_visit(p_visitor uuid)
returns table (visitors bigint, views bigint)
language plpgsql volatile security definer set search_path = '' as $$
begin
  insert into public.site_visitors as v (id) values (p_visitor)
  on conflict (id) do update set views = v.views + 1, last_seen = now();
  return query select * from public.site_visit_totals();
end $$;
revoke execute on function public.record_site_visit(uuid) from public;
grant execute on function public.record_site_visit(uuid) to anon, authenticated;
