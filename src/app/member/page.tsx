import { redirect } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import GuildShell from "@/components/guild-shell";
import { requireAccount } from "@/lib/auth";
import { signOut } from "@/app/login/actions";

async function MemberContent() {
  const { profile } = await requireAccount();

  if (
    profile.role === "showroom" &&
    profile.membership_status === "approved"
  ) {
    redirect("/showroom");
  }

  const approved =
    profile.membership_status === "approved";

  const admin =
    approved && profile.role === "admin";

  const pending =
    profile.membership_status === "pending";

  const restricted = !approved && !pending;

  return (
    <section className="guild-panel">
      <p className="guild-eyebrow">Member Portal</p>

      <h1 className="guild-title">
        Welcome{profile.first_name
          ? `, ${profile.first_name}`
          : ""}
      </h1>

      <div className="guild-divider" />

      <p className="guild-description">
        {restricted
          ? "Your account currently has restricted access."
          : approved
            ? "Your membership has been approved."
            : "Your membership request is awaiting approval."}
      </p>

      {!restricted && (
        <p className="guild-note">
          {approved
            ? "The storefront is currently under development."
            : "Once the storefront opens, you may browse inventory and build a cart while awaiting purchasing approval."}
        </p>
      )}

      <div className="guild-actions">
        {admin && (
          <Link href="/admin" className="guild-button">
            Administrator Dashboard
          </Link>
        )}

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

export default function MemberPage() {
  return (
    <GuildShell>
      <Suspense fallback={<p>Loading your account...</p>}>
        <MemberContent />
      </Suspense>
    </GuildShell>
  );
}
