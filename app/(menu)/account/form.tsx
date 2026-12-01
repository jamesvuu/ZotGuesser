"use client";

import { useActionState } from "react";
import { authenticate } from "./actions";

export default function AccountForm({ signup, next }: { signup: boolean; next: string }) {
  const [error, action, pending] = useActionState(authenticate, "");
  return (
    <form action={action} className="menu-form">
      <input type="hidden" name="mode" value={signup ? "signup" : "signin"} />
      <input type="hidden" name="next" value={next} />
      <label>
        Username
        <input
          name="username"
          autoComplete="username"
          minLength={3}
          maxLength={24}
          pattern="[A-Za-z0-9_]+"
          required
          autoCapitalize="none"
          spellCheck={false}
        />
        {signup && <span className="field-hint">3–24 letters, numbers or underscores.</span>}
      </label>
      <label>
        Password
        <input
          name="password"
          type="password"
          required
          maxLength={128}
          minLength={signup ? 12 : undefined}
          autoComplete={signup ? "new-password" : "current-password"}
        />
        {signup && <span className="field-hint">Use at least 12 characters.</span>}
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="action action-primary" disabled={pending}>
        {pending ? "One moment…" : signup ? "Create account" : "Sign in"}
      </button>
    </form>
  );
}
