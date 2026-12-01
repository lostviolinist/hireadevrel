"use client";

import { useActionState } from "react";
import { ROLES, SENIORITY, LOCATIONS, FOCUS, AVAILABILITY, WORK_AUTH } from "@/lib/options";

export type ApplicationDefaults = {
  name?: string;
  email?: string;
  headline?: string;
  current_company?: string;
  current_title?: string;
  roles?: string[];
  seniority?: string;
  availability?: string;
  focus_areas?: string[];
  location_intent?: string[];
  open_to_relocating?: boolean;
  current_city?: string;
  work_authorization?: string;
  proof_of_work?: { url: string; label?: string }[];
  socials?: { x?: string; linkedin?: string; github?: string; youtube?: string };
  pay_min?: number | null;
  pay_max?: number | null;
  earliest_start?: string;
  note_to_curator?: string;
};

export type FormState = { error?: string } | null;

export function ApplicationForm({
  action,
  defaults,
  mode,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  defaults?: ApplicationDefaults;
  mode: "apply" | "edit";
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const d = defaults ?? {};
  const has = (list: string[] | undefined, v: string) => (list ?? []).includes(v);
  const pow = [...(d.proof_of_work ?? [])];
  while (pow.length < 5) pow.push({ url: "" });

  return (
    <form action={formAction} className="stack" style={{ gap: 24, minWidth: 0 }}>
      {state?.error ? <div className="error" role="alert">{state.error}</div> : null}

      <section className="section">
        <div className="stack" style={{ gap: 6 }}>
          <h2 style={{ fontSize: 22 }}>Basics</h2>
          <span className="hint">Companies see everything here unless you turn on anonymous mode later.</span>
        </div>
        <div className="two">
          <div className="field">
            <label className="label" htmlFor="name">Full name <span className="req">*</span></label>
            <input className="input" id="name" name="name" type="text" defaultValue={d.name} required />
          </div>
          <div className="field">
            <label className="label" htmlFor="email">Email <span className="req">*</span></label>
            <input className="input" id="email" name="email" type="email" defaultValue={d.email} required readOnly={mode === "edit"} />
            <span className="hint">{mode === "edit" ? "Your login email. Contact the curator to change it." : "Only used to log in and for intros. Never shown."}</span>
          </div>
        </div>
        <div className="field">
          <label className="label" htmlFor="headline">Headline <span className="req">*</span></label>
          <input className="input" id="headline" name="headline" type="text" placeholder="Developer advocate, AI infra, 5 years" defaultValue={d.headline} required maxLength={120} />
          <span className="hint">One line. Role, area, years.</span>
        </div>
        <div className="two">
          <div className="field">
            <label className="label" htmlFor="current_company">Current company <span className="req">*</span></label>
            <input className="input" id="current_company" name="current_company" type="text" defaultValue={d.current_company} required />
          </div>
          <div className="field">
            <label className="label" htmlFor="current_title">Current title <span className="req">*</span></label>
            <input className="input" id="current_title" name="current_title" type="text" defaultValue={d.current_title} required />
          </div>
        </div>
      </section>

      <section className="section">
        <h2 style={{ fontSize: 22 }}>What you&apos;re looking for</h2>
        <div className="field">
          <span className="label">Roles wanted <span className="req">*</span></span>
          <div className="checks">
            {ROLES.map((o) => (
              <label key={o.value} className="check"><input type="checkbox" name="roles" value={o.value} defaultChecked={has(d.roles, o.value)} /> {o.label}</label>
            ))}
          </div>
        </div>
        <div className="two">
          <div className="field">
            <label className="label" htmlFor="seniority">Seniority <span className="req">*</span></label>
            <select className="input" id="seniority" name="seniority" defaultValue={d.seniority ?? "senior"} required>
              {SENIORITY.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div className="field">
            <label className="label" htmlFor="availability">Availability <span className="req">*</span></label>
            <select className="input" id="availability" name="availability" defaultValue={d.availability ?? "actively_looking"} required>
              {AVAILABILITY.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>
        <div className="field">
          <span className="label">Focus areas <span className="req">*</span></span>
          <div className="checks">
            {FOCUS.map((o) => (
              <label key={o.value} className="check"><input type="checkbox" name="focus_areas" value={o.value} defaultChecked={has(d.focus_areas, o.value)} /> {o.label}</label>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-red">
        <div className="stack" style={{ gap: 6 }}>
          <h2 style={{ fontSize: 22 }}>Where you&apos;ll work</h2>
          <span className="hint">Required. This is the first thing companies filter on. Pick every option you&apos;d genuinely take.</span>
        </div>
        <div className="field">
          <span className="label">Location intent <span className="req">*</span></span>
          <div className="checks">
            {LOCATIONS.map((o) => (
              <label key={o.value} className="check"><input type="checkbox" name="location_intent" value={o.value} defaultChecked={has(d.location_intent, o.value)} /> {o.label}</label>
            ))}
          </div>
          <label className="check" style={{ alignSelf: "flex-start" }}><input type="checkbox" name="open_to_relocating" value="yes" defaultChecked={d.open_to_relocating} /> Open to relocating</label>
        </div>
        <div className="two">
          <div className="field">
            <label className="label" htmlFor="current_city">Current city <span className="req">*</span></label>
            <input className="input" id="current_city" name="current_city" type="text" placeholder="San Francisco" defaultValue={d.current_city} required />
          </div>
          <div className="field">
            <label className="label" htmlFor="work_authorization">Work authorization <span className="req">*</span></label>
            <select className="input" id="work_authorization" name="work_authorization" defaultValue={d.work_authorization ?? "us_authorized"} required>
              {WORK_AUTH.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="stack" style={{ gap: 6 }}>
          <h2 style={{ fontSize: 22 }}>Proof of work</h2>
          <span className="hint">At least three links. Talks, videos, posts, repos or demos, communities you run, docs you wrote. This is what gets you approved.</span>
        </div>
        {pow.map((p, i) => (
          <div key={i} className="two" style={{ gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)" }}>
            <div className="field">
              <label className="label" htmlFor={`pow_url_${i}`}>Link {i + 1} {i < 3 ? <span className="req">*</span> : null}</label>
              <input className="input" id={`pow_url_${i}`} name="pow_url" type="url" placeholder="https://" defaultValue={p.url} required={i < 3} />
            </div>
            <div className="field">
              <label className="label" htmlFor={`pow_label_${i}`}>What it is</label>
              <input className="input" id={`pow_label_${i}`} name="pow_label" type="text" placeholder="Talk at KubeCon, 2.1k-star repo…" defaultValue={p.label ?? ""} maxLength={80} />
            </div>
          </div>
        ))}
        <div className="two">
          <div className="field">
            <label className="label" htmlFor="x">X</label>
            <input className="input" id="x" name="x" type="text" placeholder="@handle" defaultValue={d.socials?.x} />
          </div>
          <div className="field">
            <label className="label" htmlFor="linkedin">LinkedIn</label>
            <input className="input" id="linkedin" name="linkedin" type="text" placeholder="linkedin.com/in/…" defaultValue={d.socials?.linkedin} />
          </div>
          <div className="field">
            <label className="label" htmlFor="github">GitHub</label>
            <input className="input" id="github" name="github" type="text" placeholder="github.com/…" defaultValue={d.socials?.github} />
          </div>
          <div className="field">
            <label className="label" htmlFor="youtube">YouTube</label>
            <input className="input" id="youtube" name="youtube" type="text" placeholder="youtube.com/@…" defaultValue={d.socials?.youtube} />
          </div>
        </div>
      </section>

      <section className="section">
        <h2 style={{ fontSize: 22 }}>Optional</h2>
        <div className="two">
          <div className="field">
            <label className="label" htmlFor="pay_min">Base salary range (USD)</label>
            <div className="row" style={{ gap: 10 }}>
              <input className="input" id="pay_min" name="pay_min" type="text" inputMode="numeric" placeholder="160,000" defaultValue={d.pay_min ?? ""} />
              <span className="muted">to</span>
              <input className="input" id="pay_max" name="pay_max" type="text" inputMode="numeric" placeholder="220,000" defaultValue={d.pay_max ?? ""} aria-label="Maximum base salary" />
            </div>
            <span className="hint">Shown to companies as a range.</span>
          </div>
          <div className="field">
            <label className="label" htmlFor="earliest_start">Earliest start date</label>
            <input className="input" id="earliest_start" name="earliest_start" type="text" placeholder="e.g. January 2027" defaultValue={d.earliest_start} />
          </div>
        </div>
        <div className="field">
          <label className="label" htmlFor="note_to_curator">Note to curator</label>
          <textarea className="input" id="note_to_curator" name="note_to_curator" placeholder="Private context, references, anything that helps the review. Companies never see this." defaultValue={d.note_to_curator} />
        </div>
      </section>

      <section className="section section-dark">
        {mode === "apply" ? (
          <label className="row" style={{ gap: 14, alignItems: "flex-start", cursor: "pointer" }}>
            <input type="checkbox" name="consent" value="yes" required style={{ width: 22, height: 22, accentColor: "var(--red)", margin: "2px 0 0", flexShrink: 0 }} />
            <span style={{ fontSize: 15, lineHeight: 1.5 }}>I consent to my profile being shown to approved hiring companies. I can pause, go anonymous or delete it at any time. <span className="req">*</span></span>
          </label>
        ) : null}
        <div className="row wrapflex" style={{ gap: 16 }}>
          <button type="submit" className="btn btn-red" style={{ height: 56, padding: "0 32px" }} disabled={pending}>
            {pending ? "Sending…" : mode === "apply" ? "Submit application" : "Save changes"}
          </button>
          <span style={{ fontSize: 14, color: "var(--muted-on-dark)" }}>
            {mode === "apply" ? "You'll get a magic link by email to edit later." : "Changes show in the directory right away."}
          </span>
        </div>
      </section>
    </form>
  );
}
