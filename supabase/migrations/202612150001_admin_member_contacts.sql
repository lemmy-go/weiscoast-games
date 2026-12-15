begin;

create or replace function public.admin_member_contacts()
returns table (
  member_id uuid,
  email text,
  email_confirmed_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access required.'
      using errcode = '42501';
  end if;

  return query
    select
      u.id,
      u.email::text,
      u.email_confirmed_at
    from auth.users u
    inner join public.profiles p
      on p.id = u.id
    where p.role = 'member';
end;
$$;

revoke all
on function public.admin_member_contacts()
from public, anon, authenticated;

grant execute
on function public.admin_member_contacts()
to authenticated;

commit;
