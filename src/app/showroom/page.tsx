import { signOut } from "@/app/login/actions";
import { Suspense } from "react";
import { requireShowroom } from "@/lib/auth";

async function ShowroomContent() {
  const { supabase } = await requireShowroom();

  const { data: settings } = await supabase
    .from("site_settings")
    .select("showroom_enabled")
    .eq("id", 1)
    .single();

  return (
    <section className="guild-panel">
      <p className="guild-eyebrow">
        Tabletop Gaming
      </p>

      <h1 className="guild-title">WEISCOAST</h1>

      <div className="guild-divider" />

      <p className="guild-description">
        {settings?.showroom_enabled
          ? "Welcome to the Showroom."
          : "Showroom is currently offline."}
      </p>

      <p className="guild-note">
        {settings?.showroom_enabled
          ? "Our inventory catalog is coming soon."
          : "Awaiting activation."}
      </p>
      <form action={signOut}>
        <button
          type="submit"
          className="showroom-exit"
        >
          Exit Showroom
        </button>
      </form>
    </section>
  );
}

export default function ShowroomPage() {
  return (
    <div className="guild-shell">
      <main className="guild-main">
        <Suspense fallback={<p>Loading showroom...</p>}>
          <ShowroomContent />
        </Suspense>
      </main>
    </div>
  );
}
