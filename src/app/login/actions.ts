"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signIn(
  _previousState: { error: string },
  formData: FormData
) {
  const email = String(
    formData.get("email") ?? ""
  ).trim();

  const password = String(
    formData.get("password") ?? ""
  );

  if (!email || !password) {
    return {
      error: "Please enter your email and password.",
    };
  }

  const supabase = await createClient();

  const { data, error } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (error || !data.user?.email_confirmed_at) {
    if (data.session) {
      await supabase.auth.signOut();
    }

    return {
      error: "Unable to sign in. Check your credentials and email verification.",
    };
  }

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("role, membership_status")
      .eq("id", data.user.id)
      .single();

  if (profileError || !profile) {
    await supabase.auth.signOut();

    return {
      error: "Unable to load your account.",
    };
  }

  if (profile.role === "showroom") {
    if (profile.membership_status !== "approved") {
      await supabase.auth.signOut();

      return {
        error: "This showroom account is inactive.",
      };
    }

    redirect("/showroom");
  }

  if (
    profile.role === "admin" &&
    profile.membership_status === "approved"
  ) {
    redirect("/admin");
  }

  redirect("/member");
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(
      "Unable to sign out. Please try again."
    );
  }

  redirect("/login");
}
