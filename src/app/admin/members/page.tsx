import Link from "next/link";
import { Suspense } from "react";
import GuildShell from "@/components/guild-shell";
import { requireAdmin } from "@/lib/auth";
import {
  updateMembership,
  retryApprovalEmail,
} from "./actions";

const filters = [
  "all",
  "pending",
  "approved",
  "declined",
  "suspended",
];

function capitalize(value: string) {
  return value.charAt(0).toUpperCase()
    + value.slice(1);
}

async function MembersContent({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;

  const filter =
    params.status &&
    filters.includes(params.status)
      ? params.status
      : "all";

  let query = supabase
    .from("profiles")
    .select(
      "id, first_name, last_name, referral, membership_status, created_at, reviewed_at"
    )
    .eq("role", "member")
    .order("created_at", { ascending: false });

  if (filter !== "all") {
    query = query.eq("membership_status", filter);
  }

  const { data: members, error } = await query;

  const {
    data: notifications,
    error: notificationsError,
  } = await supabase
    .from("email_notifications")
    .select(
      "member_id, status, attempts, sent_at, last_attempt_at"
    )
    .eq("notification_type", "membership_approved");

  type ApprovalNotification = {
    member_id: string;
    status: string;
    attempts: number;
    sent_at: string | null;
    last_attempt_at: string | null;
  };

  const notificationMap =
    new Map<string, ApprovalNotification>(
      ((notifications ?? []) as ApprovalNotification[])
        .map((notification) => [
          notification.member_id,
          notification,
        ])
    );


  const {
    data: contacts,
    error: contactsError,
  } = await supabase.rpc("admin_member_contacts");

  type MemberContact = {
    member_id: string;
    email: string | null;
    email_confirmed_at: string | null;
  };

  const contactMap = new Map<string, MemberContact>(
    ((contacts ?? []) as MemberContact[]).map(
      (contact) => [contact.member_id, contact]
    )
  );

  return (
    <section className="guild-panel admin-panel">
      <p className="guild-eyebrow">Administration</p>
      <h1 className="guild-title">Membership</h1>
      <div className="guild-divider" />

      <nav className="admin-filters">
        {filters.map((status) => (
          <Link
            key={status}
            href={`/admin/members?status=${status}`}
            className={
              filter === status
                ? "admin-filter active"
                : "admin-filter"
            }
            aria-current={
              filter === status ? "page" : undefined
            }
          >
            {status === "all"
              ? "All Members"
              : capitalize(status)}
          </Link>
        ))}
      </nav>

      {error && (
        <p className="guild-form-error" role="alert">
          Unable to load membership records.
        </p>
      )}

      {!error && members?.length === 0 && (
        <p className="guild-description">
          No matching membership records.
        </p>
      )}

      {contactsError && (
        <p className="guild-form-error" role="alert">
          Unable to load member email information.
        </p>
      )}

      {notificationsError && (
        <p className="guild-form-error" role="alert">
          Unable to load email notification statuses.
        </p>
      )}

      <div className="admin-records">
        {members?.map((member) => (
          <article
            className="admin-record"
            key={member.id}
          >
            <div className="admin-record-heading">
              <h2>
                {[
                  member.first_name,
                  member.last_name,
                ].filter(Boolean).join(" ")
                  || "Unnamed Member"}
              </h2>

              <span
                className={
                  `member-status status-${member.membership_status}`
                }
              >
                {capitalize(member.membership_status)}
              </span>
            </div>

            <p className="admin-member-email">
              Email: {
                contactMap.get(member.id)?.email
                || "Unavailable"
              }
            </p>

            <p>
              Email verification: {
                !contactMap.has(member.id)
                  ? "Unavailable"
                  : contactMap.get(member.id)
                      ?.email_confirmed_at
                    ? "Verified"
                    : "Not verified"
              }
            </p>

            <p>
              Referral: {member.referral || "None"}
            </p>

            <p>
              Requested: {
                new Date(
                  member.created_at
                ).toLocaleDateString("en-US", {
                  timeZone: "America/Los_Angeles",
                })
              }
            </p>

            {member.reviewed_at && (
              <p>
                Last reviewed: {
                  new Date(
                    member.reviewed_at
                  ).toLocaleDateString("en-US", {
                    timeZone: "America/Los_Angeles",
                  })
                }
              </p>
            )}

            <form
              action={updateMembership}
              className="admin-record-actions"
            >
              <input
                type="hidden"
                name="memberId"
                value={member.id}
              />

              <label>
                Membership status
                <select
                  name="status"
                  defaultValue={
                    member.membership_status
                  }
                >
                  {filters
                    .filter((s) => s !== "all")
                    .map((status) => (
                      <option
                        key={status}
                        value={status}
                      >
                        {capitalize(status)}
                      </option>
                    ))}
                </select>
              </label>

              <button
                type="submit"
                className="guild-button"
              >
                Save Status
              </button>
            </form>

            {notificationMap.has(member.id) && (
              <div className="admin-notification">
                <p className={
                  `notification-status notification-${
                    notificationMap.get(member.id)?.status
                  }`
                }>
                  Approval email: {
                    notificationMap.get(member.id)?.status === "sending"
                      ? "Sending or awaiting review"
                      : capitalize(
                          notificationMap.get(member.id)?.status
                          || "Unknown"
                        )
                  }
                </p>

                <p>
                  Sending attempts: {
                    notificationMap.get(member.id)?.attempts
                  }
                </p>

                {notificationMap.get(member.id)?.sent_at && (
                  <p>
                    Sent: {
                      new Date(
                        notificationMap.get(member.id)!.sent_at!
                      ).toLocaleString("en-US", {
                        timeZone: "America/Los_Angeles",
                      })
                    }
                  </p>
                )}

                {notificationMap.get(member.id)?.status === "sending" && (
                  <p className="guild-note">
                    If this status persists, review email delivery
                    before attempting another send.
                  </p>
                )}

                {["failed", "pending"].includes(
                  notificationMap.get(member.id)?.status || ""
                ) &&
                  member.membership_status === "approved" &&
                  contactMap.get(member.id)?.email_confirmed_at && (
                    <form action={retryApprovalEmail}>
                      <input
                        type="hidden"
                        name="memberId"
                        value={member.id}
                      />

                      <button
                        type="submit"
                        className="guild-button guild-button-secondary"
                      >
                        {
                          notificationMap.get(member.id)?.status === "failed"
                            ? "Retry Notification"
                            : "Send Notification"
                        }
                      </button>
                    </form>
                  )}
              </div>
            )}
          </article>
        ))}
      </div>

      <div className="guild-actions">
        <Link
          href="/admin"
          className="guild-button guild-button-secondary"
        >
          Back to Dashboard
        </Link>
      </div>
    </section>
  );
}

export default function MembersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <GuildShell>
      <Suspense fallback={<p>Loading members...</p>}>
        <MembersContent searchParams={searchParams} />
      </Suspense>
    </GuildShell>
  );
}
