begin;

create or replace function public.claim_approval_email(
  p_member_id uuid,
  p_retry boolean default false
)
returns table (
  notification_id uuid,
  attempt_number integer,
  recipient_email text,
  first_name text
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator access required.'
      using errcode = '42501';
  end if;

  return query
    update public.email_notifications n
    set
      status = 'sending',
      attempts = n.attempts + 1,
      last_attempt_at = now(),
      last_error = null
    from public.profiles p
    join auth.users u on u.id = p.id
    where n.member_id = p.id
      and p.id = p_member_id
      and p.role = 'member'
      and p.membership_status = 'approved'
      and u.email is not null
      and u.email_confirmed_at is not null
      and n.notification_type = 'membership_approved'
      and (
        n.status = 'pending'
        or (p_retry and n.status = 'failed')
      )
    returning
      n.id,
      n.attempts,
      u.email::text,
      p.first_name::text;
end;
$$;

create or replace function public.finish_approval_email(
  p_notification_id uuid,
  p_attempt_number integer,
  p_success boolean,
  p_message_id text default null,
  p_error text default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  affected integer;
begin
  if not public.is_admin() then
    raise exception 'Administrator access required.'
      using errcode = '42501';
  end if;

  update public.email_notifications n
  set
    status = case
      when p_success then 'sent'
      else 'failed'
    end,
    sent_at = case
      when p_success then now()
      else null
    end,
    provider_message_id = case
      when p_success then left(p_message_id, 500)
      else null
    end,
    last_error = case
      when p_success then null
      else left(
        coalesce(p_error, 'Email sending failed.'),
        500
      )
    end
  where n.id = p_notification_id
    and n.notification_type = 'membership_approved'
    and n.status = 'sending'
    and n.attempts = p_attempt_number;

  get diagnostics affected = row_count;

  return affected = 1;
end;
$$;

revoke all on function
  public.claim_approval_email(uuid, boolean)
from public, anon, authenticated;

revoke all on function
  public.finish_approval_email(
    uuid, integer, boolean, text, text
  )
from public, anon, authenticated;

grant execute on function
  public.claim_approval_email(uuid, boolean)
to authenticated;

grant execute on function
  public.finish_approval_email(
    uuid, integer, boolean, text, text
  )
to authenticated;

commit;
