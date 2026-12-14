import Link from "next/link";
import GuildShell from "@/components/guild-shell";

export default function LoginPage() {
  return (
    <GuildShell>
      <section className="guild-panel">
        <p className="guild-eyebrow">Members Only</p>
        <h1 className="guild-title">Member Entrance</h1>
        <div className="guild-divider" />
        <p className="guild-description">
          The member entrance is currently under
          construction. Authentication will be
          available once the Guild opens.
        </p>
        <div className="guild-actions">
          <Link
            href="/"
            className="guild-button guild-button-secondary"
          >
            Return to the Entrance
          </Link>
        </div>
      </section>
    </GuildShell>
  );
}
