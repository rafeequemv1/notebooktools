-- Admin user list for www.notebooktools.com/admin.
-- private.admin_users reads auth.users, so it runs as its owner and checks
-- private.is_admin() first. The public wrapper only forwards the call and has no
-- extra rights of its own.
create or replace function private.admin_users(q text, plan_filter text, sort_by text, lim integer, off integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  term text := lower(trim(coalesce(q, '')));
  result jsonb;
begin
  if not private.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;

  with people as (
    select u.id,
           coalesce(u.email, '') as email,
           coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', '') as name,
           coalesce(p.plan, 'free') as plan,
           p.pro_since,
           coalesce(p.is_admin, false) as is_admin,
           coalesce(u.raw_app_meta_data -> 'providers', '[]'::jsonb) as providers,
           u.email_confirmed_at is not null as confirmed,
           u.created_at,
           greatest(u.last_sign_in_at, (select max(s.updated_at) from auth.sessions s where s.user_id = u.id)) as last_active,
           o.payment_id, o.amount, o.currency, o.status as order_status, o.created_at as ordered_at
      from auth.users u
      left join public.profiles p on p.id = u.id
      left join lateral (
        select x.payment_id, x.amount, x.currency, x.status, x.created_at
          from public.purchases x
         where x.user_id = u.id
         order by (x.status = 'succeeded') desc, x.created_at desc
         limit 1
      ) o on true
  ), matched as (
    select * from people
     where (term = '' or strpos(lower(email), term) > 0 or strpos(lower(name), term) > 0)
       and (coalesce(plan_filter, '') not in ('free', 'pro') or plan = plan_filter)
  ), page as (
    select *, row_number() over (
             order by case when sort_by = 'active' then last_active end desc nulls last,
                      case when sort_by = 'email' then lower(email) end,
                      created_at desc, id) as n
      from matched
     order by n
     limit least(greatest(coalesce(lim, 50), 1), 200)
    offset greatest(coalesce(off, 0), 0)
  )
  select jsonb_build_object(
    'total', (select count(*) from people),
    'pro', (select count(*) from people where plan = 'pro'),
    'new_7d', (select count(*) from people where created_at > now() - interval '7 days'),
    'active_7d', (select count(*) from people where last_active > now() - interval '7 days'),
    'matched', (select count(*) from matched),
    'users', coalesce((select jsonb_agg(to_jsonb(page) - 'n' order by n) from page), '[]'::jsonb),
    -- Paid, but no account with that email yet
    'waiting', coalesce((select jsonb_agg(jsonb_build_object('email', w.email, 'amount', w.amount, 'currency', w.currency, 'created_at', w.created_at) order by w.created_at desc)
                           from public.purchases w where w.user_id is null and w.status = 'succeeded'), '[]'::jsonb)
  ) into result;
  return result;
end;
$$;

revoke all on function private.admin_users(text, text, text, integer, integer) from public, anon;
grant execute on function private.admin_users(text, text, text, integer, integer) to authenticated;

create or replace function public.admin_users(q text default '', plan_filter text default '', sort_by text default 'newest', lim integer default 50, off integer default 0)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select private.admin_users(q, plan_filter, sort_by, lim, off);
$$;

revoke all on function public.admin_users(text, text, text, integer, integer) from public, anon;
grant execute on function public.admin_users(text, text, text, integer, integer) to authenticated;
