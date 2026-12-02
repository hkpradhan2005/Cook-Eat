-- Forward-only follow-up: allow identities without email and pin the definer's
-- search path. Email is an Auth-owned field, not editable client profile data.
alter table public.profiles alter column email drop not null;

create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email);
  return new;
end;
$$;

create or replace function public.sync_profile_email()
returns trigger
language plpgsql security definer
set search_path = ''
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row execute function public.sync_profile_email();

-- No user-editable columns exist yet. Retain SELECT RLS and remove UPDATE access.
drop policy if exists "A person can update their own profile" on public.profiles;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
revoke all on function public.handle_new_user() from public;
revoke all on function public.sync_profile_email() from public;
