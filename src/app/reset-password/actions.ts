"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function resetPassword(
  _previousState: { error: string },
  formData: FormData
) {
  const password = String(
    formData.get("password") ?? ""
  );

  const confirmation = String(
    formData.get("confirmPassword") ?? ""
  );

  if (
    password.length < 12 ||
    new TextEncoder().encode(password).length > 72
  ) {
    return {
      error: "Use at least 12 characters and no more than 72 UTF-8 bytes.",
    };
  }

  if (password !== confirmation) {
    return { error: "Passwords do not match." };
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user || !user.email_confirmed_at) {
    redirect("/forgot-password");
  }

  const { error } = await supabase.auth.updateUser({
    password,
  });

  if (error) {
    console.error("Password update failed:", {
      code: error.code,
      status: error.status,
    });

    return {
      error: "Unable to update your password. Please request a fresh reset link.",
    };
  }

  const { error: signOutError } =
    await supabase.auth.signOut({ scope: "global" });

  if (signOutError) {
    return {
      error: "Password updated, but automatic sign-out failed. Please sign out manually.",
    };
  }

  redirect("/login?password=updated");
}
