import Link from "next/link";
import { Suspense } from "react";
import {
  Users,
  Package,
  ShoppingBag,
  Monitor,
  CalendarDays,
  Settings,
} from "lucide-react";

import GuildShell from "@/components/guild-shell";
import { requireAdmin } from "@/lib/auth";
import { signOut } from "@/app/login/actions";

const sections = [
  {
    name: "Membership",
    description: "Review and manage accounts",
    icon: Users,
    href: "/admin/members",
  },
  {
    name: "Inventory",
    description: "Products and TCGT synchronization",
    icon: Package,
  },
  {
    name: "Orders",
    description: "Payments and fulfillment",
    icon: ShoppingBag,
  },
  {
    name: "Showroom",
    description: "Device access and display settings",
    icon: Monitor,
    href: "/admin/settings",
  },
  {
    name: "Game Nights",
    description: "Private events and invitations",
    icon: CalendarDays,
  },
  {
    name: "Settings",
    description: "Registration and purchasing",
    icon: Settings,
    href: "/admin/settings",
  },
];

async function AdminContent() {
  const { supabase, profile } = await requireAdmin();

  const [pending, approved, settings] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("membership_status", "pending")
        .eq("role", "member"),

      supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("membership_status", "approved")
        .in("role", ["member", "admin"]),

      supabase
        .from("site_settings")
        .select("*")
        .eq("id", 1)
        .single(),
    ]);

  return (
    <section className="guild-panel admin-panel">
      <p className="guild-eyebrow">Administration</p>

      <h1 className="guild-title">
        Welcome, {profile.first_name || "Administrator"}
      </h1>

      <div className="guild-divider" />

      <div className="admin-stats">
        <div className="admin-stat">
          <strong>
            {pending.error ? "—" : pending.count ?? 0}
          </strong>
          <span>Pending Members</span>
        </div>

        <div className="admin-stat">
          <strong>
            {approved.error ? "—" : approved.count ?? 0}
          </strong>
          <span>Approved Members</span>
        </div>

        <div className="admin-stat">
          <strong>—</strong>
          <span>Orders</span>
        </div>
      </div>

      <div className="admin-grid">
        {sections.map((section) => {
          const Icon = section.icon;

          const content = (
            <>
              <Icon size={26} />
              <h2>{section.name}</h2>
              <p>{section.description}</p>
              {!section.href && (
                <small>Coming soon</small>
              )}
            </>
          );

          return section.href ? (
            <Link
              key={section.name}
              href={section.href}
              className="admin-tile"
            >
              {content}
            </Link>
          ) : (
            <div
              key={section.name}
              className="admin-tile admin-tile-disabled"
            >
              {content}
            </div>
          );
        })}
      </div>

      <div className="admin-status">
        <span>
          Registration: {settings.error
            ? "Unavailable"
            : settings.data?.registration_enabled
              ? "Open" : "Closed"}
        </span>
        <span>
          Purchasing: {settings.error
            ? "Unavailable"
            : settings.data?.purchasing_enabled
              ? "Enabled" : "Disabled"}
        </span>
        <span>
          Showroom: {settings.error
            ? "Unavailable"
            : settings.data?.showroom_enabled
              ? "Online" : "Offline"}
        </span>
      </div>

      <div className="guild-actions">
        <Link href="/member" className="guild-button">
          Member Portal
        </Link>

        <form action={signOut}>
          <button
            className="guild-button guild-button-secondary"
            type="submit"
          >
            Sign Out
          </button>
        </form>
      </div>
    </section>
  );
}

export default function AdminPage() {
  return (
    <GuildShell>
      <Suspense fallback={<p>Loading dashboard...</p>}>
        <AdminContent />
      </Suspense>
    </GuildShell>
  );
}
