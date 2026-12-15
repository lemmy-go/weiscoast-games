import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireAccount() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user || !user.email_confirmed_at) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    throw new Error("Unable to load account profile.");
  }

  return { supabase, user, profile };
}

export async function requireAdmin() {
  const account = await requireAccount();

  if (
    account.profile.role !== "admin" ||
    account.profile.membership_status !== "approved"
  ) {
    redirect("/member");
  }

  return account;
}

export async function requireShowroom() {
  const account = await requireAccount();

  if (
    account.profile.role !== "showroom" ||
    account.profile.membership_status !== "approved"
  ) {
    redirect("/member");
  }

  return account;
}
