"use client";

import { useActionState } from "react";
import { resendVerification } from "./actions";

export default function ResendForm() {
  const [state, action, pending] = useActionState(
    resendVerification,
    {
      error: "",
      success: false,
    }
  );

  return (
    <form action={action} className="guild-form">
      <label>
        Email Address
        <input
          type="email"
          name="email"
          autoComplete="email"
          maxLength={254}
          required
        />
      </label>

      {state.error && !pending && (
        <p className="guild-form-error" role="alert">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        className="guild-button"
        disabled={pending}
      >
        {pending
          ? "Submitting..."
          : "Resend Verification Email"}
      </button>

      {state.success && !pending && (
        <p className="guild-note" role="status">
          If your account requires verification,
          you may receive a new confirmation email.
          Please check your inbox and spam folder.
        </p>
      )}
    </form>
  );
}
