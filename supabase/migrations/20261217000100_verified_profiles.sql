-- Supabase Auth owns password hashes. This table contains only verified profile data.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  username text,
  email_verified_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint valid_profile_email check (
    char_length(email) <= 254
    and char_length(split_part(email, '@', 1)) <= 64
    and email ~* '^[^@[:space:]]+@[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?([.][a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)+$'
    and split_part(email, '@', 1) !~ '(^[.]|[.]$|[.][.])'
  )
);

alter table public.profiles enable row level security;
revoke all on table public.profiles from public, anon, authenticated;
grant select on table public.profiles to authenticated;

create policy "Read own verified profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

create function public.sync_verified_profile()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if new.email_confirmed_at is null or new.email is null or new.deleted_at is not null then
    if tg_op = 'UPDATE' then
      delete from public.profiles where id = new.id;
    end if;
    return new;
  end if;

  insert into public.profiles (id, email, full_name, username, email_verified_at)
  values (
    new.id, lower(new.email),
    nullif(btrim(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name')), ''),
    nullif(btrim(new.raw_user_meta_data ->> 'username'), ''),
    new.email_confirmed_at
  )
  on conflict (id) do update set
    email = excluded.email,
    email_verified_at = excluded.email_verified_at,
    full_name = excluded.full_name,
    username = excluded.username;
  return new;
end;
$$;

revoke all on function public.sync_verified_profile() from public, anon, authenticated;

create trigger sync_verified_profile
  after insert or update of email_confirmed_at, email, raw_user_meta_data, deleted_at
  on auth.users for each row execute function public.sync_verified_profile();
