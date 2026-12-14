import Link from "next/link";

export default function GuildShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="guild-shell">
      <header className="guild-header">
        <Link href="/" className="guild-brand">
          Weiscoast Games
        </Link>
        <Link href="/login" className="guild-nav">
          Member Entrance
        </Link>
      </header>

      <main className="guild-main">
        {children}
      </main>

      <footer className="guild-footer">
        Weiscoast Games · Weiscoast LLC
      </footer>
    </div>
  );
}
