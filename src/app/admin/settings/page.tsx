import Link from "next/link";
import { Suspense } from "react";
import GuildShell from "@/components/guild-shell";
import { requireAdmin } from "@/lib/auth";
import { updateShowroom, updateRegistration } from "./actions";

async function SettingsContent() {
  const { supabase } = await requireAdmin();

  const [settingsResult, devicesResult] =
    await Promise.all([
      supabase
        .from("site_settings")
        .select("*")
        .eq("id", 1)
        .single(),

      supabase
        .from("profiles")
        .select(
          "id, first_name, membership_status"
        )
        .eq("role", "showroom"),
    ]);

  const settings = settingsResult.data;
  const devices = devicesResult.data;

  return (
    <section className="guild-panel admin-panel">
      <p className="guild-eyebrow">Administration</p>
      <h1 className="guild-title">Site Settings</h1>
      <div className="guild-divider" />

      {settingsResult.error && (
        <p className="guild-form-error" role="alert">
          Unable to load site settings.
        </p>
      )}

      {settings && (
        <div className="admin-records">

          <article className="admin-record">
            <div className="admin-record-heading">
              <h2>Customer Registration</h2>
              <span className="member-status">
                {settings.registration_enabled
                  ? "Enabled" : "Disabled"}
              </span>
            </div>
            <p>
              Allow customers to create accounts.
            </p>
            <form
              action={updateRegistration}
              className="admin-record-actions"
            >
              <input
                type="hidden"
                name="enabled"
                value={String(
                  !settings.registration_enabled
                )}
              />

              <button
                type="submit"
                className="guild-button"
              >
                {settings.registration_enabled
                  ? "Close Registration"
                  : "Open Registration"}
              </button>
            </form>
          </article>

          <article className="admin-record">
            <div className="admin-record-heading">
              <h2>Purchasing</h2>
              <span className="member-status">
                {settings.purchasing_enabled
                  ? "Enabled" : "Disabled"}
              </span>
            </div>
            <p>
              Allow approved members to purchase
              inventory for local pickup.
            </p>
            <small>
              Locked until checkout and pickup
              requirements are satisfied.
            </small>
          </article>

          <article className="admin-record">
            <div className="admin-record-heading">
              <h2>Showroom</h2>
              <span className={
                settings.showroom_enabled
                  ? "member-status status-approved"
                  : "member-status"
              }>
                {settings.showroom_enabled
                  ? "Online" : "Offline"}
              </span>
            </div>

            <p>
              Control the dedicated garage display.
              This does not enable purchasing.
            </p>

            <form
              action={updateShowroom}
              className="admin-record-actions"
            >
              <input
                type="hidden"
                name="enabled"
                value={String(
                  !settings.showroom_enabled
                )}
              />

              <button
                type="submit"
                className="guild-button"
              >
                {settings.showroom_enabled
                  ? "Deactivate Showroom"
                  : "Activate Showroom"}
              </button>
            </form>
          </article>

          <article className="admin-record">
            <h2>Showroom Accounts</h2>

            {devicesResult.error && (
              <p>Unable to load showroom accounts.</p>
            )}

            {!devicesResult.error &&
              devices?.length === 0 && (
                <p>No showroom accounts configured.</p>
              )}

            {devices?.map((device) => (
              <div
                key={device.id}
                className="admin-device"
              >
                <span>
                  {device.first_name || "Showroom"}
                </span>

                <span className="member-status">
                  {device.membership_status}
                </span>
              </div>
            ))}

            <small>
              Sign in through the regular login page
              using the dedicated showroom credentials.
            </small>
          </article>

        </div>
      )}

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

export default function SettingsPage() {
  return (
    <GuildShell>
      <Suspense fallback={<p>Loading settings...</p>}>
        <SettingsContent />
      </Suspense>
    </GuildShell>
  );
}
