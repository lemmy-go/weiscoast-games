import Link from "next/link";
import GuildShell from "@/components/guild-shell";

export default function JoinPage() {
  return (
    <GuildShell>
      <section className="guild-panel">
        <p className="guild-eyebrow">An Invitation Awaits</p>
        <h1 className="guild-title">
          Request an Invitation
        </h1>
        <div className="guild-divider" />
        <p className="guild-description">
          The Weiscoast Guild is a private community.
          Membership is free, subject to approval,
          and independent of merchandise purchases.
        </p>
        <p className="guild-note" style={{marginTop: 24}}>
          Membership requests are not yet open.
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
