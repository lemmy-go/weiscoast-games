import Link from "next/link";
import GuildShell from "@/components/guild-shell";
import ResendForm from "./resend-form";

export default function ResendVerificationPage() {
  return (
    <GuildShell>
      <section className="guild-panel">
        <p className="guild-eyebrow">Weiscoast</p>

        <h1 className="guild-title">
          Verify Your Email
        </h1>

        <div className="guild-divider" />

        <p className="guild-description">
          Enter your email address to request
          a new verification email.
        </p>

        <ResendForm />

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
