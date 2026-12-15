import Link from "next/link";
import { Suspense } from "react";
import GuildShell from "@/components/guild-shell";
import { requireAdmin } from "@/lib/auth";
import { signOut } from "@/app/login/actions";

async function AdminContent() {
  const { supabase, profile } = await requireAdmin();

  const { count, error } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true })
    .eq("membership_status", "pending");

  return (
    <section className="guild-panel">
      <p className="guild-eyebrow">Administration</p>

      <h1 className="guild-title">
        Dashboard
      </h1>

      <div className="guild-divider" />

      <p className="guild-description">
        Welcome, {profile.first_name || "Administrator"}.
      </p>

      <p className="guild-note">
        Administrator access verified.
      </p>

      <p className="guild-description">
        Pending membership requests:{" "}
        {error ? "Unavailable" : count ?? 0}
      </p>

      <div className="guild-actions">
        <Link
          href="/member"
          className="guild-button"
        >
          Member Portal
        </Link>

        <form action={signOut}>
          <button
            type="submit"
            className="guild-button guild-button-secondary"
          >
            Sign Out
          </button>
        </form>
      </div>
    </section>
  );
}

export default function AdminPage() {
  return (
    <GuildShell>
      <Suspense fallback={<p>Loading dashboard...</p>}>
        <AdminContent />
      </Suspense>
    </GuildShell>
  );
}
