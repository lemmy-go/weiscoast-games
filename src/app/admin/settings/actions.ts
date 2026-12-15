"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

export async function updateShowroom(
  formData: FormData
) {
  const { supabase } = await requireAdmin();

  const value = formData.get("enabled");

  if (value !== "true" && value !== "false") {
    throw new Error("Invalid showroom setting.");
  }

  const { data, error } = await supabase
    .from("site_settings")
    .update({
      showroom_enabled: value === "true",
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .select("id")
    .single();

  if (error || !data) {
    throw new Error("Unable to update showroom.");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/settings");
  revalidatePath("/showroom");
}


export async function updateRegistration(
  formData: FormData
) {
  const { supabase } = await requireAdmin();

  const value = formData.get("enabled");

  if (value !== "true" && value !== "false") {
    throw new Error("Invalid registration setting.");
  }

  const { data, error } = await supabase
    .from("site_settings")
    .update({
      registration_enabled: value === "true",
      updated_at: new Date().toISOString(),
    })
    .eq("id", 1)
    .select("id")
    .single();

  if (error || !data) {
    throw new Error("Unable to update registration.");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/settings");
  revalidatePath("/join");
}
