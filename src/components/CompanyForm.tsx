"use client";

import { useActionState } from "react";
import { ROLES, SENIORITY, COMPANY_LOCATIONS } from "@/lib/options";
import type { FormState } from "@/components/ApplicationForm";

export function CompanyForm({ action }: { action: (state: FormState, formData: FormData) => Promise<FormState> }) {
  const [state, formAction, pending] = useActionState(action, null);
  return (
    <form action={formAction} className="stack" style={{ gap: 24, minWidth: 0 }}>
      {state?.error ? <div className="error" role="alert">{state.error}</div> : null}

      <section className="section">
        <h2 style={{ fontSize: 22 }}>You</h2>
        <div className="two">
          <div className="field">
            <label className="label" htmlFor="contact_name">Your name <span className="req">*</span></label>
            <input className="input" id="contact_name" name="contact_name" type="text" required />
          </div>
          <div className="field">
            <label className="label" htmlFor="contact_email">Work email <span className="req">*</span></label>
            <input className="input" id="contact_email" name="contact_email" type="email" placeholder="you@company.com" required />
            <span className="hint">Login is by magic link to this address.</span>
          </div>
        </div>
        <div className="two">
          <div className="field">
            <label className="label" htmlFor="company_name">Company <span className="req">*</span></label>
            <input className="input" id="company_name" name="company_name" type="text" required />
          </div>
          <div className="field">
            <label className="label" htmlFor="website">Company website <span className="req">*</span></label>
            <input className="input" id="website" name="website" type="text" placeholder="https://" required />
          </div>
        </div>
        <div className="field">
          <label className="label" htmlFor="contact_title">Your role</label>
          <input className="input" id="contact_title" name="contact_title" type="text" placeholder="e.g. Head of Marketing, Founder, Recruiter" />
        </div>
      </section>

      <section className="section section-red">
        <div className="stack" style={{ gap: 6 }}>
          <h2 style={{ fontSize: 22 }}>The role</h2>
          <span className="hint">Location and pay range are required. Candidates filter on both, and so does the curator.</span>
        </div>
        <div className="field">
          <span className="label">Roles you&apos;re hiring for <span className="req">*</span></span>
          <div className="checks">
            {ROLES.map((o) => <label key={o.value} className="check"><input type="checkbox" name="roles_hiring" value={o.value} /> {o.label}</label>)}
          </div>
        </div>
        <div className="field">
          <span className="label">Location <span className="req">*</span></span>
          <div className="checks">
            {COMPANY_LOCATIONS.map((o) => <label key={o.value} className="check"><input type="checkbox" name="locations" value={o.value} /> {o.label}</label>)}
          </div>
        </div>
        <div className="two">
          <div className="field">
            <label className="label" htmlFor="seniority">Seniority <span className="req">*</span></label>
            <select className="input" id="seniority" name="seniority" defaultValue="senior" required>
              {SENIORITY.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="pay_min">Base salary range (USD) <span className="req">*</span></label>
            <div className="row" style={{ gap: 10 }}>
              <input className="input" id="pay_min" name="pay_min" type="text" inputMode="numeric" placeholder="170,000" required />
              <span className="muted">to</span>
              <input className="input" id="pay_max" name="pay_max" type="text" inputMode="numeric" placeholder="230,000" aria-label="Maximum base salary" required />
            </div>
          </div>
        </div>
        <div className="field">
          <label className="label" htmlFor="job_link">Job link <span className="req">*</span></label>
          <input className="input" id="job_link" name="job_link" type="text" placeholder="https://jobs.company.com/devrel" required />
          <span className="hint">A public posting, or a doc the curator can read.</span>
        </div>
        <div className="field">
          <label className="label" htmlFor="about">What DevRel looks like at your company</label>
          <textarea className="input" id="about" name="about" placeholder="Team size, who the hire reports to, what success looks like in the first six months." />
        </div>
      </section>

      <section className="section section-dark">
        <div className="stack" style={{ gap: 12 }}>
          <label className="row" style={{ gap: 14, alignItems: "flex-start", cursor: "pointer" }}>
            <input type="checkbox" name="attest_hiring" value="yes" required style={{ width: 22, height: 22, accentColor: "var(--red)", margin: "2px 0 0", flexShrink: 0 }} />
            <span style={{ fontSize: 15, lineHeight: 1.5 }}>We&apos;re a hiring company, not an agency or recruiter, and this is a real open role. <span className="req">*</span></span>
          </label>
          <label className="row" style={{ gap: 14, alignItems: "flex-start", cursor: "pointer" }}>
            <input type="checkbox" name="attest_no_export" value="yes" required style={{ width: 22, height: 22, accentColor: "var(--red)", margin: "2px 0 0", flexShrink: 0 }} />
            <span style={{ fontSize: 15, lineHeight: 1.5 }}>We won&apos;t export, scrape or share profile data outside the directory. <span className="req">*</span></span>
          </label>
        </div>
        <div className="row wrapflex" style={{ gap: 16 }}>
          <button type="submit" className="btn btn-red" style={{ height: 56, padding: "0 32px" }} disabled={pending}>{pending ? "Sending…" : "Request access"}</button>
          <span style={{ fontSize: 14, color: "var(--muted-on-dark)" }}>Answered within a day.</span>
        </div>
      </section>
    </form>
  );
}
