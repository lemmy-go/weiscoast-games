import Image from "next/image";
import Link from "next/link";
import GuildShell from "@/components/guild-shell";

export default function Home() {
  return (
    <GuildShell>
      <section className="guild-panel">
        <Image
          src="/branding/guild-mark.svg"
          alt="Weiscoast Victorian spire emblem"
          width={100}
          height={182}
          className="guild-mark"
          priority
        />

        <h1 className="guild-title guild-wordmark">
          WEISCOAST
        </h1>

        <p className="guild-eyebrow guild-brand-subtitle">
          Tabletop Gaming
        </p>

        <div className="guild-divider" />

        <p className="guild-description">
          A gathering place for collectors,
          adventurers, strategists and friends.
          Discover good games, good company
          and a community built around the table.
        </p>

        <div className="guild-actions">
          <Link href="/login" className="guild-button">
            Enter
          </Link>

          <Link
            href="/join"
            className="guild-button guild-button-secondary"
          >
            Request an Invitation
          </Link>
        </div>

        <p className="guild-note">
          Membership is complimentary and subject
          to approval.
        </p>
      </section>
    </GuildShell>
  );
}
