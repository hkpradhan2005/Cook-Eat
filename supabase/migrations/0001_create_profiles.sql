-- Profiles: one row per account. Created for Phase 1 (app 2.x).
-- Apply to the Supabase project once it exists, from the Supabase
-- dashboard SQL editor or with `supabase db push` (see supabase/README.md).
-- Rollback, if ever needed: drop the trigger, then the functions, then
-- the table, in that order (no real user data exists yet in Phase 1).

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- A person can read only their own profile.
create policy "A person can read their own profile"
  on public.profiles for select
  using (auth.uid() = id);

-- A person can update only their own profile.
create policy "A person can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Keep updated_at current on edits.
create or replace function public.set_profiles_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_profiles_updated_at();

-- Create the profile row automatically when an account is created.
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
