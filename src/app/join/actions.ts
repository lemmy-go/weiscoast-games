"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const registrationSchema = z.object({
  firstName: z.string().trim().min(1).max(60),
  lastName: z.string().trim().min(1).max(60),
  email: z.string().trim().email().max(254),
  password: z.string().min(12).max(72),
  confirmPassword: z.string(),
  referral: z.string().trim().max(500),
}).refine(
  (data) => data.password === data.confirmPassword,
  {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  }
);

export async function register(
  _previousState: {
    error: string;
    success: boolean;
  },
  formData: FormData
) {
  const parsed = registrationSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
    referral: formData.get("referral") ?? "",
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ??
        "Please check your registration details.",
      success: false,
    };
  }

  const supabase = await createClient();

  const { data: registrationOpen, error: settingsError } =
    await supabase.rpc("is_registration_open");

  if (settingsError || registrationOpen !== true) {
    return {
      error: "Registration is currently closed.",
      success: false,
    };
  }

  const {
    firstName,
    lastName,
    email,
    password,
    referral,
  } = parsed.data;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (!siteUrl) {
    return {
      error: "Registration is temporarily unavailable.",
      success: false,
    };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: new URL(
        "/auth/confirm",
        siteUrl
      ).toString(),
      data: {
        first_name: firstName,
        last_name: lastName,
        referral,
      },
    },
  });

  if (error) {
    return {
      error:
        "Unable to complete registration. Please try again later.",
      success: false,
    };
  }

  if (data.session) {
    await supabase.auth.signOut();
  }

  return {
    error: "",
    success: true,
  };
}
