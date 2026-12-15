import "server-only";
import { requireAdmin } from "@/lib/auth";
import {
  sendMembershipApprovedEmail,
} from "./membership-approved";

type ClaimedNotification = {
  notification_id: string;
  attempt_number: number;
  recipient_email: string;
  first_name: string | null;
};

export async function processApprovalEmail(
  memberId: string,
  retry = false
) {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase.rpc(
    "claim_approval_email",
    {
      p_member_id: memberId,
      p_retry: retry,
    }
  );

  if (error) {
    console.error(
      "Unable to claim approval notification:",
      error.code
    );
    return;
  }

  const notification = (
    data as ClaimedNotification[] | null
  )?.[0];

  if (!notification) {
    return;
  }

  let messageId: string;

  try {
    const result = await sendMembershipApprovedEmail({
      email: notification.recipient_email,
      firstName: notification.first_name,
    });

    if (result.accepted.length !== 1) {
      throw new Error("Recipient was not accepted.");
    }

    messageId = result.messageId;
  } catch (error) {
    const smtpError = error as {
      code?: string;
      responseCode?: number;
    };

    console.error("Approval email sending error:", {
      code: smtpError.code,
      responseCode: smtpError.responseCode,
    });

    // A definite SMTP rejection or authentication
    // failure can be retried manually.
    const definiteFailure =
      smtpError.code === "EAUTH" ||
      (
        typeof smtpError.responseCode === "number" &&
        smtpError.responseCode >= 400 &&
        smtpError.responseCode <= 599
      );

    if (!definiteFailure) {
      // Delivery may be uncertain. Leave the record
      // in sending status for administrator review.
      return;
    }

    const { error: finishError } = await supabase.rpc(
      "finish_approval_email",
      {
        p_notification_id: notification.notification_id,
        p_attempt_number: notification.attempt_number,
        p_success: false,
        p_message_id: null,
        p_error: "SMTP rejected the email or authentication.",
      }
    );

    if (finishError) {
      console.error(
        "Unable to record notification failure:",
        finishError.code
      );
    }

    return;
  }

  const { data: recorded, error: finishError } =
    await supabase.rpc(
      "finish_approval_email",
      {
        p_notification_id: notification.notification_id,
        p_attempt_number: notification.attempt_number,
        p_success: true,
        p_message_id: messageId,
        p_error: null,
      }
    );

  if (finishError || !recorded) {
    console.error(
      "Email accepted, but notification result was not recorded."
    );
  }
}
