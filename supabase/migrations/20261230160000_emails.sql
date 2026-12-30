-- Welcome emails, unsubscribes and the Emails tab on /admin.
-- The "emails" edge function sends; a cron job calls it every 5 minutes while a switch is on.
-- type: welcome = new signups, invite = people who joined before it was switched on,
--       pro = purchase confirmation (sent by dodo-webhook), test = sent to admins only.
create extension if not exists pg_net with schema extensions;
create extension if not exists pg_cron;

create table public.email_log (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('welcome', 'invite', 'pro', 'test')),
  user_id uuid references auth.users (id) on delete cascade,
  email text not null,
  status text not null default 'queued' check (status in ('queued', 'sent', 'failed')),
  attempts integer not null default 1,
  error text,
  resend_id text unique,
  clicks jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  sent_at timestamptz,
  delivered_at timestamptz,
  opened_at timestamptz,
  clicked_at timestamptz,
  bounced_at timestamptz,
  complained_at timestamptz,
  unsubscribed_at timestamptz
);
-- One welcome or invite per person, ever.
create unique index email_log_once_idx on public.email_log (user_id) where type in ('welcome', 'invite');
create index email_log_user_idx on public.email_log (user_id);
create index email_log_created_idx on public.email_log (created_at desc);

create table public.email_unsubscribes (
  email text primary key,
  created_at timestamptz not null default now()
);

create table public.email_settings (
  id boolean primary key default true check (id),
  welcome_on boolean not null default false,
  welcome_since timestamptz not null default now(),
  invite_on boolean not null default false,
  invite_per_day integer not null default 50 check (invite_per_day between 0 and 1000)
);
insert into public.email_settings default values;

-- Server only: no policies, and no table rights for site visitors or accounts.
alter table public.email_log enable row level security;
alter table public.email_unsubscribes enable row level security;
alter table public.email_settings enable row level security;
revoke all on public.email_log, public.email_unsubscribes, public.email_settings from anon, authenticated;
grant all on public.email_log, public.email_unsubscribes, public.email_settings to service_role;

-- Free, confirmed, not an admin, not unsubscribed, never bounced or complained, not written to yet.
create or replace function private.email_audience()
returns table (user_id uuid, email text, joined timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select u.id, u.email::text, u.created_at
    from auth.users u
    join public.profiles p on p.id = u.id
   where u.email_confirmed_at is not null and coalesce(u.email, '') <> ''
     and p.plan = 'free' and not coalesce(p.is_admin, false)
     and not exists (select 1 from public.email_unsubscribes x where x.email = lower(u.email))
     and not exists (select 1 from public.email_log l where l.type in ('welcome', 'invite') and l.user_id = u.id)
     and not exists (select 1 from public.email_log l where lower(l.email) = lower(u.email) and (l.bounced_at is not null or l.complained_at is not null));
$$;
revoke all on function private.email_audience() from public, anon, authenticated;

-- Invites stop by themselves after 2 spam complaints or 5 bounces in a week.
create or replace function private.email_invites_halted()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select count(complained_at) >= 2 or count(bounced_at) >= 5
    from public.email_log where type = 'invite' and created_at > now() - interval '7 days';
$$;
revoke all on function private.email_invites_halted() from public, anon, authenticated;

-- Picks who to write to now and logs them as queued, so nobody is picked twice.
create or replace function public.email_claim()
returns table (id uuid, email text, name text, type text)
language plpgsql
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  s public.email_settings;
  room integer;
begin
  select * into s from public.email_settings;
  if s.invite_on and not private.email_invites_halted() then
    select greatest(least(s.invite_per_day - count(*), 5), 0) into room
      from public.email_log l where l.type = 'invite' and l.created_at > now() - interval '24 hours';
  else
    room := 0;
  end if;

  return query
  with again as (
    -- Not sent the first time. Resend ignores repeats of the same id for 24 hours.
    update public.email_log l
       set attempts = l.attempts + 1, status = 'queued', updated_at = now()
     where l.type in ('welcome', 'invite') and l.status in ('queued', 'failed') and l.attempts < 3
       and l.updated_at < now() - interval '10 minutes' and l.created_at > now() - interval '20 hours'
       and case l.type when 'welcome' then s.welcome_on else s.invite_on end
       and not exists (select 1 from public.email_unsubscribes x where x.email = lower(l.email))
       and exists (select 1 from public.profiles p where p.id = l.user_id and p.plan = 'free')
    returning l.id, l.user_id, l.email, l.type
  ), fresh as (
    insert into public.email_log (type, user_id, email)
    (select 'welcome', a.user_id, a.email from private.email_audience() a
      where s.welcome_on and a.joined >= s.welcome_since and a.joined < now() - interval '3 minutes'
      order by a.joined limit 20)
    union all
    (select 'invite', a.user_id, a.email from private.email_audience() a
      where a.joined < s.welcome_since
      order by a.joined desc limit room)
    on conflict do nothing
    returning id, user_id, email, type
  ), picked as (select * from again union all select * from fresh)
  select k.id, k.email, coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', ''), k.type
    from picked k join auth.users u on u.id = k.user_id;
end;
$$;
revoke all on function public.email_claim() from public, anon, authenticated;
grant execute on function public.email_claim() to service_role;

-- Opens, clicks and unsubscribes (by our id) and delivery reports (by Resend's id).
create or replace function public.email_event(event text, log_id uuid default null, provider_id text default null, link text default null)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  address text;
begin
  update public.email_log l set
      delivered_at = case when event in ('delivered', 'opened', 'clicked') then coalesce(l.delivered_at, now()) else l.delivered_at end,
      opened_at = case when event in ('opened', 'clicked') then coalesce(l.opened_at, now()) else l.opened_at end,
      clicked_at = case when event = 'clicked' then coalesce(l.clicked_at, now()) else l.clicked_at end,
      clicks = case when event = 'clicked' and link is not null
                    then jsonb_set(l.clicks, array[link], to_jsonb(coalesce((l.clicks ->> link)::integer, 0) + 1)) else l.clicks end,
      bounced_at = case when event = 'bounced' then coalesce(l.bounced_at, now()) else l.bounced_at end,
      complained_at = case when event = 'complained' then coalesce(l.complained_at, now()) else l.complained_at end,
      unsubscribed_at = case when event = 'unsubscribed' then coalesce(l.unsubscribed_at, now()) else l.unsubscribed_at end,
      updated_at = now()
   where (log_id is not null and l.id = log_id) or (provider_id is not null and l.resend_id = provider_id)
  returning lower(l.email) into address;
  if address is null then return false; end if;
  if event in ('unsubscribed', 'complained') then
    insert into public.email_unsubscribes (email) values (address) on conflict do nothing;
  end if;
  return true;
end;
$$;
revoke all on function public.email_event(text, uuid, text, text) from public, anon, authenticated;
grant execute on function public.email_event(text, uuid, text, text) to service_role;

-- The cron job proves itself with a secret that only the database holds.
do $$ begin perform vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'email_cron_secret', 'Lets the cron job call the emails function'); end $$;

create or replace function public.email_key_ok(key text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'email_cron_secret' and decrypted_secret = key);
$$;
revoke all on function public.email_key_ok(text) from public, anon, authenticated;
grant execute on function public.email_key_ok(text) to service_role;

create or replace function private.email_call(route text)
returns bigint
language sql
security definer
set search_path = ''
as $$
  select net.http_post(
    url := 'https://vgqfjwwnezwhzwfhpmkz.supabase.co/functions/v1/emails/' || route,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-email-key',
      (select decrypted_secret from vault.decrypted_secrets where name = 'email_cron_secret')),
    timeout_milliseconds := 60000);
$$;
revoke all on function private.email_call(text) from public, anon, authenticated;

select cron.schedule('send-emails', '*/5 * * * *',
  $$select private.email_call('run') from public.email_settings where welcome_on or invite_on$$);

-- Everything the Emails tab shows. days = 0 means all time. Test emails are left out.
create or replace function private.admin_emails(tz text, days integer)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  since timestamptz := case when coalesce(days, 0) > 0 then (((now() at time zone tz)::date - days + 1)::timestamp at time zone tz) else '-infinity'::timestamptz end;
  result jsonb;
begin
  if not private.is_admin() then
    raise exception 'Admins only' using errcode = '42501';
  end if;

  with mail as (
    select l.*, exists (
             select 1 from public.purchases p
              where p.user_id = l.user_id and p.status = 'succeeded' and l.type <> 'pro'
                and p.created_at between l.sent_at and l.sent_at + interval '30 days') as upgraded
      from public.email_log l where l.type <> 'test' and l.created_at >= since
  ), first_day as (
    select greatest(min(created_at), since) as d from mail
  )
  select jsonb_build_object(
    'types', coalesce((select jsonb_object_agg(type, row) from (
        select type, jsonb_build_object('sent', count(*) filter (where status = 'sent'), 'failed', count(*) filter (where status = 'failed'),
               'delivered', count(delivered_at), 'opened', count(opened_at), 'clicked', count(clicked_at),
               'upgraded', count(*) filter (where upgraded), 'unsubscribed', count(unsubscribed_at),
               'bounced', count(bounced_at), 'complained', count(complained_at)) as row
          from mail group by type) t), '{}'::jsonb),
    'links', coalesce((select jsonb_agg(jsonb_build_array(type, link, n) order by n desc) from (
        select m.type, c.key as link, sum(c.value::integer) as n from mail m, jsonb_each_text(m.clicks) c group by 1, 2) x), '[]'::jsonb),
    'days', coalesce((select jsonb_agg(jsonb_build_array(g.day::date,
               (select count(*) from mail m where m.status = 'sent' and (m.created_at at time zone tz)::date = g.day::date)) order by g.day)
          from first_day f, generate_series((f.d at time zone tz)::date::timestamp, (now() at time zone tz)::date::timestamp, interval '1 day') as g(day)), '[]'::jsonb),
    'recent', coalesce((select jsonb_agg(to_jsonb(r) order by r.created_at desc) from (
        select email, type, status, created_at, delivered_at, opened_at, clicked_at, bounced_at, complained_at, unsubscribed_at, upgraded
          from mail order by created_at desc limit 100) r), '[]'::jsonb),
    'settings', (select jsonb_build_object('welcome_on', welcome_on, 'invite_on', invite_on, 'invite_per_day', invite_per_day,
                   'halted', private.email_invites_halted(),
                   'left', (select count(*) from private.email_audience() a where a.joined < welcome_since)) from public.email_settings),
    'unsubscribed_total', (select count(*) from public.email_unsubscribes),
    'reports', exists (select 1 from public.email_log where delivered_at is not null and opened_at is null)
  ) into result;
  return result;
end;
$$;
revoke all on function private.admin_emails(text, integer) from public, anon;
grant execute on function private.admin_emails(text, integer) to authenticated;

create or replace function public.admin_emails(tz text default 'UTC', days integer default 30)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select private.admin_emails(tz, days);
$$;
revoke all on function public.admin_emails(text, integer) from public, anon;
grant execute on function public.admin_emails(text, integer) to authenticated;

-- Pro confirmations sent before this log existed.
insert into public.email_log (type, user_id, email, status, created_at, sent_at)
select 'pro', user_id, email, 'sent', created_at, created_at
  from public.purchases where status = 'succeeded' and product_id = 'pdt_0NqwhiU4r4xHT1O5izA99' and created_at > '2026-12-29' and amount > 0;
