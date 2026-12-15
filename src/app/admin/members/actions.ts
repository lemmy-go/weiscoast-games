"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

const validStatuses = [
  "pending",
  "approved",
  "declined",
  "suspended",
];

export async function updateMembership(
  formData: FormData
) {
  const { supabase, user } = await requireAdmin();

  const memberId = String(
    formData.get("memberId") ?? ""
  );

  const status = String(
    formData.get("status") ?? ""
  );

  if (
    !memberId ||
    memberId === user.id ||
    !validStatuses.includes(status)
  ) {
    throw new Error("Invalid membership update.");
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({
      membership_status: status,
      reviewed_at: new Date().toISOString(),
      reviewed_by: user.id,
    })
    .eq("id", memberId)
    .eq("role", "member")
    .select("id")
    .single();

  if (error || !data) {
    throw new Error("Unable to update membership.");
  }

  revalidatePath("/admin/members");
  revalidatePath("/admin");
}
