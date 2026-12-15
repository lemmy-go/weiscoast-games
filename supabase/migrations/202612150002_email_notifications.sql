begin;

create table public.email_notifications (
  id uuid primary key default gen_random_uuid(),

  member_id uuid not null
    references public.profiles(id)
    on delete cascade,

  notification_type text not null,

  status text not null default 'pending'
    check (
      status in (
        'pending',
        'sending',
        'sent',
        'failed',
        'cancelled'
      )
    ),

  attempts integer not null default 0
    check (attempts >= 0),

  created_at timestamptz not null default now(),
  last_attempt_at timestamptz,
  sent_at timestamptz,

  provider_message_id text,
  last_error text,

  unique (member_id, notification_type)
);

alter table public.email_notifications
  enable row level security;

revoke all
on public.email_notifications
from anon, authenticated;

grant select
on public.email_notifications
to authenticated;

create policy "Administrators can read notifications"
on public.email_notifications
for select
to authenticated
using (public.is_admin());

create or replace function
  public.queue_membership_approval_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.role = 'member'
    and new.membership_status = 'approved'
    and old.membership_status in (
      'pending',
      'declined'
    )
    and exists (
      select 1
      from auth.users u
      where u.id = new.id
        and u.email is not null
        and u.email_confirmed_at is not null
    )
  then
    insert into public.email_notifications (
      member_id,
      notification_type
    )
    values (
      new.id,
      'membership_approved'
    )
    on conflict (
      member_id,
      notification_type
    )
    do nothing;
  end if;

  return new;
end;
$$;

revoke all
on function public.queue_membership_approval_email()
from public, anon, authenticated;

create trigger queue_membership_approval_email
after update of membership_status
on public.profiles
for each row
execute function
  public.queue_membership_approval_email();

commit;
