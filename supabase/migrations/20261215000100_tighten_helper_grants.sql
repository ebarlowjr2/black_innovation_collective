-- Role helper functions are only needed by signed-in users (inside RLS policies).
revoke execute on function public.current_app_role() from public, anon;
revoke execute on function public.has_role(public.app_role) from public, anon;
grant execute on function public.current_app_role() to authenticated;
grant execute on function public.has_role(public.app_role) to authenticated;
