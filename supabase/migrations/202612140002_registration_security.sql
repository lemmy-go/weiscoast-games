begin;

create or replace function public.is_registration_open()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select registration_enabled
      from public.site_settings
      where id = 1
    ),
    false
  );
$$;

revoke all
on function public.is_registration_open()
from public;

grant execute
on function public.is_registration_open()
to anon, authenticated;

create or replace function public.enforce_registration_gate()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_registration_open() then
    raise exception 'Registration is currently closed.';
  end if;

  return new;
end;
$$;

revoke all
on function public.enforce_registration_gate()
from public;

drop trigger if exists weiscoast_registration_gate
on auth.users;

create trigger weiscoast_registration_gate
before insert on auth.users
for each row
execute function public.enforce_registration_gate();

commit;
