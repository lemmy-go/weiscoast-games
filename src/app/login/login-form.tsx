"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(
    signIn,
    { error: "" }
  );

  return (
    <form action={action} className="guild-form">
      <label>
        Email address
        <input
          type="email"
          name="email"
          autoComplete="email"
          required
        />
      </label>

      <label>
        Password
        <input
          type="password"
          name="password"
          autoComplete="current-password"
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
        {pending ? "Signing In..." : "Sign In"}
      </button>
    </form>
  );
}
