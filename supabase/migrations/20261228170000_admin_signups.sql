-- Signups per day for the chart on /admin: [["2026-12-28", 20], ...], every day since
-- the first account, in the admin's time zone. Same access rule as admin_users.
create or replace function private.admin_signups(tz text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  result jsonb;
begin
  if not private.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;

  with per_day as (
    select (created_at at time zone tz)::date as day, count(*) as n from auth.users group by 1
  )
  select coalesce(jsonb_agg(jsonb_build_array(g.day::date, coalesce(p.n, 0)) order by g.day), '[]'::jsonb)
    into result
    from generate_series((select min(day) from per_day)::timestamp, (now() at time zone tz)::date::timestamp, interval '1 day') as g(day)
    left join per_day p on p.day = g.day::date;
  return result;
end;
$$;

revoke all on function private.admin_signups(text) from public, anon;
grant execute on function private.admin_signups(text) to authenticated;

create or replace function public.admin_signups(tz text default 'UTC')
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select private.admin_signups(tz);
$$;

revoke all on function public.admin_signups(text) from public, anon;
grant execute on function public.admin_signups(text) to authenticated;
