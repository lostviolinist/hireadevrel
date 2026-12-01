"use client";

import { useActionState } from "react";
import { sendMagicLink } from "./actions";

export function LoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(sendMagicLink, null);
  return (
    <form action={formAction} className="panel" style={{ gap: 18, maxWidth: 480 }}>
      {state?.error ? <div className="error" role="alert">{state.error}</div> : null}
      <input type="hidden" name="next" value={next} />
      <div className="field">
        <label className="label" htmlFor="email">Email</label>
        <input className="input" id="email" name="email" type="email" placeholder="you@example.com" autoComplete="email" required autoFocus />
        <span className="hint">The address you applied or requested access with.</span>
      </div>
      <button type="submit" className="btn btn-red" disabled={pending}>{pending ? "Sending…" : "Email me a magic link"}</button>
    </form>
  );
}
