import Link from "next/link";
import { Suspense } from "react";
import GuildShell from "@/components/guild-shell";
import { createClient } from "@/lib/supabase/server";
import RegistrationForm from "./registration-form";

async function JoinContent() {
  const supabase = await createClient();

  const { data: registrationOpen, error } =
    await supabase.rpc("is_registration_open");

  return (
    <section className="guild-panel">
      <p className="guild-eyebrow">
        Weiscoast
      </p>

      <h1 className="guild-title">
        Request an Invitation
      </h1>

      <div className="guild-divider" />

      <p className="guild-description">
        Join our private tabletop gaming community.
      </p>

      {!error && registrationOpen === true ? (
        <RegistrationForm />
      ) : (
        <p className="guild-note">
          Membership registration is currently
          closed. Please check back soon.
        </p>
      )}

      <div className="guild-actions">
        <Link
          href="/login"
          className="guild-button guild-button-secondary"
        >
          Already a Member?
        </Link>

        <Link
          href="/"
          className="guild-text-link"
        >
          Return to Entrance
        </Link>
      </div>
    </section>
  );
}

export default function JoinPage() {
  return (
    <GuildShell>
      <Suspense fallback={<p>Loading...</p>}>
        <JoinContent />
      </Suspense>
    </GuildShell>
  );
}
