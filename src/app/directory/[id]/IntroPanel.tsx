"use client";

import { useActionState, useState } from "react";
import { requestIntro, type IntroState } from "./actions";

export function IntroPanel({
  candidateId,
  firstName,
  roles,
  openCount,
  cap,
  existing,
}: {
  candidateId: string;
  firstName: string;
  roles: string[];
  openCount: number;
  cap: number;
  existing: { status: string; role: string; days: number } | null;
}) {
  const [state, formAction, pending] = useActionState<IntroState, FormData>(requestIntro, null);
  const [open, setOpen] = useState(false);

  if (state?.sent || existing) {
    const status = state?.sent ? "pending" : existing!.status;
    const role = state?.sent ? "" : existing!.role;
    return (
      <div className="panel" style={{ background: "var(--ink)", color: "#fff", borderColor: "var(--ink)" }}>
        <div className="row" style={{ gap: 12 }}>
          <span style={{ width: 40, height: 40, borderRadius: "50%", background: status === "accepted" ? "var(--red)" : "#3a3836", display: "inline-flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" aria-hidden="true"><path d="M20 6L9 17l-5-5" /></svg>
          </span>
          <h2 style={{ fontSize: 22, color: "#fff" }}>{status === "accepted" ? "Intro accepted" : status === "pending" ? "Request sent" : "Request " + status}</h2>
        </div>
        <p style={{ fontSize: 15, lineHeight: 1.5, color: "var(--line)" }}>
          {status === "pending"
            ? `${firstName} has your note. You'll get an email when they answer.`
            : status === "accepted"
              ? `${firstName} said yes. Check your inbox for the intro email.`
              : `${firstName} ${status === "declined" ? "declined" : "didn't answer"} this one.`}
          {role ? ` Role: ${role}.` : ""}
        </p>
        {status === "pending" ? (
          <span className="pill pill-red" style={{ alignSelf: "flex-start" }}>Pending · expires in {state?.sent ? 7 : existing!.days} days</span>
        ) : null}
      </div>
    );
  }

  if (!open) {
    return (
      <div className="panel" style={{ borderColor: "var(--ink)" }}>
        <div className="stack" style={{ gap: 6 }}>
          <h2 style={{ fontSize: 22 }}>Request an intro</h2>
          <p className="muted" style={{ fontSize: 14, lineHeight: 1.5 }}>
            {firstName} gets an email with your role and note, and accepts or declines. On accept, one email introduces you both.
          </p>
        </div>
        <button type="button" className="btn btn-red" onClick={() => setOpen(true)} disabled={openCount >= cap}>Request intro</button>
        <span className="muted" style={{ fontSize: 13, textAlign: "center" }}>{openCount} of {cap} open requests used</span>
      </div>
    );
  }

  return (
    <form action={formAction} className="panel" style={{ borderColor: "var(--red)" }}>
      {state?.error ? <div className="error" role="alert">{state.error}</div> : null}
      <input type="hidden" name="candidate_id" value={candidateId} />
      <div className="stack" style={{ gap: 6 }}>
        <span className="mono eyebrow">Intro request</span>
        <h2 style={{ fontSize: 22 }}>Which role, and why {firstName}?</h2>
      </div>
      <div className="field">
        <label className="label" htmlFor="role">Role <span className="req">*</span></label>
        <input className="input" id="role" name="role" type="text" list="role-ideas" placeholder="Senior Developer Advocate · SF in-person · $180k to $240k" required />
        <datalist id="role-ideas">{roles.map((r) => <option key={r} value={r} />)}</datalist>
        <span className="hint">Title, location and pay range. The candidate sees exactly this.</span>
      </div>
      <div className="field">
        <label className="label" htmlFor="note">Note <span className="req">*</span></label>
        <textarea className="input" id="note" name="note" required minLength={20} placeholder="Loved your edge inference talk. We're building exactly that layer and need someone to own the developer story. Happy to share more on a call." />
        <span className="hint">Be specific. Generic notes get declined.</span>
      </div>
      <div className="two" style={{ gap: 12 }}>
        <button type="submit" className="btn btn-red" disabled={pending}>{pending ? "Sending…" : "Send request"}</button>
        <button type="button" className="btn btn-outline" onClick={() => setOpen(false)}>Cancel</button>
      </div>
      <span className="hint">Expires in 7 days if unanswered. {firstName}&apos;s email is only shared if they accept.</span>
    </form>
  );
}
