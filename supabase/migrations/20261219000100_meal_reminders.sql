-- Applied to Fitzer on 2026-12-19. Only the browser owner can manage their schedule.
begin;
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;
create schema fitzer_push;
revoke all on schema fitzer_push from public, anon, authenticated;

create table public.meal_reminders (
  endpoint text primary key check(length(endpoint) between 20 and 1500 and endpoint like 'https://%'),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  keys jsonb not null check(jsonb_typeof(keys) = 'object' and keys ?& array['auth','p256dh'] and length(keys::text)<500),
  timezone text not null check(length(timezone) between 1 and 80),
  times jsonb not null check(jsonb_typeof(times)='object' and times <> '{}'::jsonb and length(times::text)<180),
  changed_at timestamptz not null default now()
);
create index meal_reminders_owner on public.meal_reminders(user_id);
alter table public.meal_reminders enable row level security;
revoke all on public.meal_reminders from public,anon,authenticated;
grant select,insert,update,delete on public.meal_reminders to authenticated;
create policy own_reminders on public.meal_reminders for all to authenticated
  using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);

create function fitzer_push.validate_settings() returns trigger language plpgsql set search_path = '' as $$
begin
  if not exists (select 1 from pg_timezone_names where name=new.timezone) or exists (
    select 1 from jsonb_each_text(new.times)
    where key not in ('breakfast','lunch','snack','dinner') or value is null
      or value !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
  ) then raise exception 'Invalid time zone or meal time'; end if;
  if tg_op='UPDATE' and (new.endpoint<>old.endpoint or new.user_id<>old.user_id) then
    raise exception 'Device cannot be reassigned';
  end if;
  if tg_op='INSERT' and (select count(*) from public.meal_reminders
      where user_id=new.user_id and endpoint<>new.endpoint)>=8 then
    raise exception 'Too many devices';
  end if;
  new.changed_at=now();
  return new;
end $$;
create trigger validate_meals before insert or update on public.meal_reminders
  for each row execute function fitzer_push.validate_settings();

create table fitzer_push.deliveries (
  ticket uuid primary key default gen_random_uuid(),
  endpoint text not null references public.meal_reminders(endpoint) on delete cascade,
  meal text not null,
  local_day date not null,
  created_at timestamptz not null default now(),
  claimed boolean not null default false,
  unique(endpoint,meal,local_day)
);
alter table fitzer_push.deliveries enable row level security;

create function fitzer_push.dispatch() returns void language plpgsql set search_path='' as $$
begin
  delete from fitzer_push.deliveries where created_at < now()-interval '2 days';
  -- The two-minute overlap covers a delayed cron run. The unique constraint deduplicates it.
  insert into fitzer_push.deliveries(endpoint,meal,local_day)
  select m.endpoint, t.key, timezone(m.timezone,minute)::date
  from public.meal_reminders m cross join lateral jsonb_each_text(m.times) t
  cross join generate_series(date_trunc('minute',now())-interval '2 minutes',
    date_trunc('minute',now()),interval '1 minute') minute
  where to_char(timezone(m.timezone,minute),'HH24:MI')=t.value
    and minute>=date_trunc('minute',m.changed_at)
  on conflict do nothing;

  perform net.http_post(
    url:='https://fitzer-three.vercel.app/api/meal-push',
    body:=jsonb_build_object('ticket',d.ticket),
    timeout_milliseconds:=20000
  )
  from fitzer_push.deliveries d where not d.claimed and d.created_at > now()-interval '3 minutes';
end $$;

-- A private, one-time ticket is the only capability passed to the sender.
create function public.claim_meal_push(p_ticket uuid, p_expired boolean default false)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  job fitzer_push.deliveries;
  payload jsonb;
begin
  if p_expired then
    delete from public.meal_reminders m using fitzer_push.deliveries d
      where d.ticket=p_ticket and d.claimed and d.endpoint=m.endpoint
      and m.changed_at<=d.created_at and d.created_at>now()-interval '5 minutes';
    return null;
  end if;
  update fitzer_push.deliveries set claimed=true
    where ticket=p_ticket and not claimed and created_at>now()-interval '3 minutes'
    returning * into job;
  if not found then return null; end if;
  select jsonb_build_object('endpoint',m.endpoint,'keys',m.keys,'meal',job.meal) into payload
    from public.meal_reminders m where m.endpoint=job.endpoint and m.changed_at<=job.created_at;
  return payload;
end $$;
revoke all on function public.claim_meal_push(uuid,boolean) from public,authenticated;
grant execute on function public.claim_meal_push(uuid,boolean) to anon;
select cron.schedule('fitzer-meals','* * * * *','select fitzer_push.dispatch()');
commit;
