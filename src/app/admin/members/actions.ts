"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { processApprovalEmail } from "@/lib/email/process-approval";
import { z } from "zod";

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

  if (status === "approved") {
    try {
      await processApprovalEmail(memberId);
    } catch {
      console.error("Approval notification processing failed.");
    }
  }

  revalidatePath("/admin/members");
  revalidatePath("/admin");
}


export async function retryApprovalEmail(
  formData: FormData
) {
  await requireAdmin();

  const parsed = z.string().uuid().safeParse(
    formData.get("memberId")
  );

  if (!parsed.success) {
    throw new Error("Invalid member ID.");
  }

  try {
    await processApprovalEmail(parsed.data, true);
  } finally {
    revalidatePath("/admin/members");
    revalidatePath("/admin");
  }
}
