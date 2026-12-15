"use client";

import { useActionState } from "react";
import { requestPasswordReset } from "./actions";

export default function RecoveryForm() {
  const [state, action, pending] = useActionState(
    requestPasswordReset,
    { error: "", success: false }
  );

  if (state.success) {
    return (
      <p className="guild-note" role="status">
        If an eligible account exists for this
        email address, you will receive
        instructions to reset your password.
        Please check your inbox and spam folder.
      </p>
    );
  }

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

      {state.error && (
        <p className="guild-form-error" role="alert">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        className="guild-button"
        disabled={pending}
      >
        {pending ? "Submitting..." : "Send Reset Link"}
      </button>
    </form>
  );
}
