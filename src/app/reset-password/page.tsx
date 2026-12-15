import { Suspense } from "react";
import GuildShell from "@/components/guild-shell";
import { requireAccount } from "@/lib/auth";
import ResetForm from "./reset-form";

async function ResetContent() {
  await requireAccount();

  return (
    <section className="guild-panel">
      <p className="guild-eyebrow">Weiscoast</p>

      <h1 className="guild-title">
        Reset Your Password
      </h1>

      <div className="guild-divider" />

      <p className="guild-description">
        Choose a new password for your account.
      </p>

      <ResetForm />
    </section>
  );
}

export default function ResetPasswordPage() {
  return (
    <GuildShell>
      <Suspense fallback={<p>Loading...</p>}>
        <ResetContent />
      </Suspense>
    </GuildShell>
  );
}
