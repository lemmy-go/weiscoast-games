import Link from "next/link";
import GuildShell from "@/components/guild-shell";
import RecoveryForm from "./recovery-form";

export default function ForgotPasswordPage() {
  return (
    <GuildShell>
      <section className="guild-panel">
        <p className="guild-eyebrow">Weiscoast</p>

        <h1 className="guild-title">
          Forgot Your Password?
        </h1>

        <div className="guild-divider" />

        <p className="guild-description">
          Enter the email address associated
          with your account.
        </p>

        <RecoveryForm />

        <div className="guild-actions">
          <Link
            href="/login"
            className="guild-text-link"
          >
            Return to Member Entrance
          </Link>
        </div>
      </section>
    </GuildShell>
  );
}
