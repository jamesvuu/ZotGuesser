"use client";

import { useActionState } from "react";
import { Flag, KeyRound } from "lucide-react";
import { enterParty } from "./actions";

export default function PartyForms({
  requestId,
  code,
  capacity,
}: {
  requestId: string;
  code: string;
  capacity: number;
}) {
  const [createError, create, creating] = useActionState(enterParty, "");
  const [joinError, join, joining] = useActionState(enterParty, "");
  return (
    <div className="party-options">
      <form action={create} className="menu-panel menu-form">
        <h2>
          <Flag size={20} />
          Create a party
        </h2>
        <p>Get a six-digit code to invite up to {capacity - 1} friends.</p>
        <input type="hidden" name="intent" value="create" />
        <input type="hidden" name="request" value={requestId} />
        {createError && (
          <p className="form-error" role="alert">
            {createError}
          </p>
        )}
        <button className="action action-primary" disabled={creating}>
          {creating ? "Creating…" : "Create party"}
        </button>
      </form>
      <form action={join} className="menu-panel menu-form">
        <h2>
          <KeyRound size={20} />
          Join a party
        </h2>
        <input type="hidden" name="intent" value="join" />
        <label>
          Party code
          <input
            name="code"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            minLength={6}
            maxLength={6}
            pattern="[0-9]{6}"
            placeholder="6 digits"
            defaultValue={code}
            required
          />
        </label>
        {joinError && (
          <p className="form-error" role="alert">
            {joinError}
          </p>
        )}
        <button className="action action-secondary" disabled={joining}>
          {joining ? "Joining…" : "Join party"}
        </button>
      </form>
    </div>
  );
}
