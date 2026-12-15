import Link from "next/link";
import GuildShell from "@/components/guild-shell";
import LoginForm from "./login-form";

export default function LoginPage() {
  return (
    <GuildShell>
      <section className="guild-panel">
        <p className="guild-eyebrow">Weiscoast</p>
        <h1 className="guild-title">Member Entrance</h1>
        <div className="guild-divider" />

        <p className="guild-description">
          Welcome back.
        </p>

        <LoginForm />

        <div className="login-help-links">
          <Link
            href="/forgot-password"
            className="guild-text-link"
          >
            Forgot Your Password?
          </Link>

          <Link
            href="/resend-verification"
            className="guild-text-link"
          >
            Resend Verification Email
          </Link>
        </div>

        <div className="guild-actions">
          <Link
            href="/join"
            className="guild-button guild-button-secondary"
          >
            Request an Invitation
          </Link>

          <Link href="/" className="guild-text-link">
            Return to the Entrance
          </Link>
        </div>
      </section>
    </GuildShell>
  );
}
