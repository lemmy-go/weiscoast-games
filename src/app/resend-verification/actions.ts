"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export async function resendVerification(
  _previousState: {
    error: string;
    success: boolean;
  },
  formData: FormData
) {
  const parsed = z.string()
    .trim()
    .email()
    .max(254)
    .safeParse(formData.get("email"));

  if (!parsed.success) {
    return {
      error: "Please enter a valid email address.",
      success: false,
    };
  }

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!siteUrl) {
    return {
      error: "Email verification is temporarily unavailable.",
      success: false,
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.resend({
    type: "signup",
    email: parsed.data,
    options: {
      emailRedirectTo: new URL(
        "/auth/confirm",
        siteUrl
      ).toString(),
    },
  });

  if (error) {
    console.error("Verification resend:", {
      code: error.code,
      status: error.status,
    });
  }

  return {
    error: "",
    success: true,
  };
}
