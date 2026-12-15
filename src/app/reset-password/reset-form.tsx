"use client";

import { useActionState } from "react";
import { resetPassword } from "./actions";

export default function ResetForm() {
  const [state, action, pending] = useActionState(
    resetPassword,
    { error: "" }
  );

  return (
    <form action={action} className="guild-form">
      <label>
        New Password
        <input
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={72}
          required
        />
        <small>Use at least 12 characters.</small>
      </label>

      <label>
        Confirm New Password
        <input
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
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
        {pending ? "Updating..." : "Update Password"}
      </button>
    </form>
  );
}
