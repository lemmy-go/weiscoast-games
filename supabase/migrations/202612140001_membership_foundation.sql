begin;

-- Membership approval states
create type public.membership_status as enum (
  'pending',
  'approved',
  'declined',
  'suspended'
);

-- Account roles
create type public.account_role as enum (
  'member',
  'admin',
  'showroom'
);

-- Member profiles
create table public.profiles (
  id uuid primary key
    references auth.users(id) on delete cascade,

  first_name text not null default '',
  last_name text not null default '',
  referral text,

  membership_status public.membership_status
    not null default 'pending',

  role public.account_role
    not null default 'member',

  created_at timestamptz
    not null default now(),

  reviewed_at timestamptz,

  reviewed_by uuid
    references auth.users(id) on delete set null
);

-- Global administrator settings
create table public.site_settings (
  id integer primary key default 1
    check (id = 1),

  purchasing_enabled boolean
    not null default false,

  showroom_enabled boolean
    not null default false,

  registration_enabled boolean
    not null default false,

  updated_at timestamptz
    not null default now()
);

insert into public.site_settings (id)
values (1);

-- Administrator permission check
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and role = 'admin'
      and membership_status = 'approved'
  );
$$;

revoke all on function public.is_admin()
from public, anon, authenticated;

grant execute on function public.is_admin()
to authenticated;

-- Automatically create profiles for new users
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (
    id,
    first_name,
    last_name,
    referral
  )
  values (
    new.id,
    left(coalesce(
      new.raw_user_meta_data ->> 'first_name', ''
    ), 100),
    left(coalesce(
      new.raw_user_meta_data ->> 'last_name', ''
    ), 100),
    left(
      new.raw_user_meta_data ->> 'referral',
      250
    )
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user()
from public, anon, authenticated;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_user();

-- Backfill accounts created before this migration
insert into public.profiles (
  id,
  first_name,
  last_name,
  referral
)
select
  id,
  left(coalesce(
    raw_user_meta_data ->> 'first_name', ''
  ), 100),
  left(coalesce(
    raw_user_meta_data ->> 'last_name', ''
  ), 100),
  left(raw_user_meta_data ->> 'referral', 250)
from auth.users
on conflict (id) do nothing;

-- Database-level security
alter table public.profiles
enable row level security;

alter table public.site_settings
enable row level security;

revoke all on public.profiles
from public, anon, authenticated;

revoke all on public.site_settings
from public, anon, authenticated;

grant select, update on public.profiles
to authenticated;

grant select, update on public.site_settings
to authenticated;

-- Members can read their own profiles
create policy "Read own profile"
on public.profiles
for select
to authenticated
using (id = (select auth.uid()));

-- Administrators can read all profiles
create policy "Admins read profiles"
on public.profiles
for select
to authenticated
using ((select public.is_admin()));

-- Only administrators can modify profiles
create policy "Admins update profiles"
on public.profiles
for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

-- Authenticated users can read site settings
create policy "Read site settings"
on public.site_settings
for select
to authenticated
using (true);

-- Only administrators can change settings
create policy "Admins update site settings"
on public.site_settings
for update
to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

commit;
