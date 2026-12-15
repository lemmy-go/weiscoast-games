"use client";

import Link from "next/link";
import { useActionState } from "react";
import { register } from "./actions";

export default function RegistrationForm() {
  const [state, action, pending] = useActionState(
    register,
    {
      error: "",
      success: false,
    }
  );

  if (state.success) {
    return (
      <div className="registration-success">
        <h2>Check Your Email</h2>

        <p>
          If registration was successful, you will
          receive an email with instructions to
          verify your address.
        </p>

        <p>
          After verifying your email, return here
          to sign in.
        </p>

        <Link
          href="/login"
          className="guild-button"
        >
          Member Entrance
        </Link>
      </div>
    );
  }

  return (
    <form
      action={action}
      className="guild-form"
    >
      <div className="registration-name">
        <label>
          First Name
          <input
            name="firstName"
            autoComplete="given-name"
            maxLength={60}
            required
          />
        </label>

        <label>
          Last Name
          <input
            name="lastName"
            autoComplete="family-name"
            maxLength={60}
            required
          />
        </label>
      </div>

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

      <label>
        Password
        <input
          type="password"
          name="password"
          autoComplete="new-password"
          minLength={12}
          maxLength={72}
          required
        />
        <small>
          Use at least 12 characters.
        </small>
      </label>

      <label>
        Confirm Password
        <input
          type="password"
          name="confirmPassword"
          autoComplete="new-password"
          required
        />
      </label>

      <label>
        How did you hear about us? (Optional)
        <textarea
          name="referral"
          rows={3}
          maxLength={500}
        />
      </label>

      <p className="registration-note">
        Verified members may explore our catalog
        once it becomes available. Purchasing
        requires membership approval. Game night
        invitations are managed separately.
      </p>

      {state.error && (
        <p
          className="guild-form-error"
          role="alert"
        >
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
          : "Request Membership"}
      </button>
    </form>
  );
}
