-- Auth owns verified identity fields. Only the owner can sync training preferences.
alter table public.profiles
  add column fitness_profile jsonb not null default '{}'::jsonb
    check (jsonb_typeof(fitness_profile) = 'object' and octet_length(fitness_profile::text) <= 32768),
  add column onboarding_completed boolean not null default false,
  add column avatar_url text,
  add column last_sign_in_at timestamptz;

create policy "Update own training details" on public.profiles for update
  to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
grant update (fitness_profile, onboarding_completed) on public.profiles to authenticated;

-- The existing verification trigger runs first, including on a new Google account.
create function public.sync_sign_in_details() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set
    avatar_url = coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    last_sign_in_at = new.last_sign_in_at
  where id = new.id;
  return new;
end;
$$;
revoke execute on function public.sync_sign_in_details() from public, anon, authenticated;
create trigger update_profile_sign_in after insert or update of
  email_confirmed_at, raw_user_meta_data, last_sign_in_at on auth.users
  for each row execute function public.sync_sign_in_details();

update public.profiles p set
  avatar_url = coalesce(u.raw_user_meta_data->>'avatar_url', u.raw_user_meta_data->>'picture'),
  last_sign_in_at = u.last_sign_in_at
from auth.users u where u.id = p.id;

create table public.workout_days (
  user_id uuid not null references public.profiles(id) on delete cascade,
  workout_date date not null check (isfinite(workout_date)),
  primary key (user_id, workout_date)
);
alter table public.workout_days enable row level security;
revoke all on public.workout_days from public, anon, authenticated;
grant select, insert on public.workout_days to authenticated;
create policy "Read own workout days" on public.workout_days for select
  to authenticated using ((select auth.uid()) = user_id);
create policy "Record own workout days" on public.workout_days for insert
  to authenticated with check ((select auth.uid()) = user_id);

-- Merge changed fields only. An existing browser profile seeds an empty cloud profile once.
create function public.sync_training(
  account_id uuid, seed jsonb, changes jsonb, completed boolean, recorded_days date[]
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  profile public.profiles%rowtype;
  merged jsonb;
begin
  if auth.uid() is null or auth.uid() is distinct from account_id then
    raise exception 'Account mismatch' using errcode = '42501';
  end if;
  select * into strict profile from public.profiles where id = account_id for update;
  merged := (case when profile.fitness_profile = '{}'::jsonb then seed
                  else profile.fitness_profile end) || changes;
  if merged is distinct from profile.fitness_profile or (completed and not profile.onboarding_completed) then
    update public.profiles set fitness_profile = merged,
      onboarding_completed = profile.onboarding_completed or completed
      where id = account_id returning * into profile;
  end if;
  insert into public.workout_days (user_id, workout_date)
    select account_id, d from unnest(recorded_days) as d
    on conflict do nothing;
  return jsonb_build_object(
    'profile', profile.fitness_profile,
    'completed', profile.onboarding_completed,
    'days', coalesce((select jsonb_agg(workout_date order by workout_date)
      from public.workout_days where user_id = account_id), '[]'::jsonb)
  );
end;
$$;
revoke execute on function public.sync_training(uuid,jsonb,jsonb,boolean,date[]) from public, anon;
grant execute on function public.sync_training(uuid,jsonb,jsonb,boolean,date[]) to authenticated;
