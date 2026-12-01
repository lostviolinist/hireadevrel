import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AvailabilityPill, StatusPill } from "@/components/Pills";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AVAILABILITY, label, labels, LOCATIONS, SENIORITY } from "@/lib/options";
import { daysLeft, initials, one, shortDate } from "@/lib/format";
import { effectiveStatus } from "@/lib/intros";
import { answerIntroAsCandidate, deleteProfile, setAnonymous, setAvailability, setListed } from "./actions";

export const metadata: Metadata = { title: "My profile" };

export default async function MePage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const viewer = await requireViewer("/me");
  const sp = await searchParams;
  if (!viewer.candidate) {
    return (
      <div className="stack" style={{ minHeight: "100vh" }}>
        <Header viewer={viewer} />
        <main style={{ padding: "96px 0" }}>
          <div className="wrap stack" style={{ gap: 16, maxWidth: 600 }}>
            <h1 style={{ fontSize: 40 }}>No candidate profile for {viewer.email}</h1>
            <p className="muted" style={{ fontSize: 16, lineHeight: 1.55 }}>If you meant to apply as a DevRel, <Link href="/apply">apply here</Link>. If you&apos;re hiring, <Link href="/companies">request company access</Link>.</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const supabase = await createClient();
  const [{ data: c }, { data: intros }] = await Promise.all([
    supabase.from("candidates").select("*").eq("id", viewer.candidate.id).single(),
    supabase
      .from("intro_requests")
      .select("id, role, note, status, expires_at, created_at, answered_at, companies(name)")
      .eq("candidate_id", viewer.candidate.id)
      .order("created_at", { ascending: false }),
  ]);
  if (!c) return null;
  const first = c.name.split(" ")[0];
  const reqs = (intros ?? []).map((r) => ({ ...r, status: effectiveStatus(r), company: one<{ name: string }>(r.companies)?.name ?? "A company" }));
  const acceptedN = reqs.filter((r) => r.status === "accepted").length;
  const approved = c.status === "approved";

  return (
    <div className="stack bg-warm" style={{ minHeight: "100vh" }}>
      <Header viewer={viewer} current="/me" />
      <main style={{ padding: "40px 0 80px" }}>
        <div className="wrap stack" style={{ gap: 28 }}>
          {sp.saved ? <div className="notice">Saved. Changes show in the directory right away.</div> : null}
          {sp.error === "confirm" ? <div className="error">Type DELETE to confirm deleting your profile.</div> : null}

          <div className="row between wrapflex" style={{ gap: 24, alignItems: "flex-end" }}>
            <div className="stack" style={{ gap: 8 }}>
              <span className="mono eyebrow">Your profile</span>
              <h1 className="h1" style={{ fontSize: 40, lineHeight: 1.05 }}>Hi {first}</h1>
              <div className="row wrapflex" style={{ gap: 10 }}>
                {approved ? <span className={`pill ${c.listed ? "pill-dark" : "pill-grey"}`}>Approved · {c.listed ? "listed" : "paused"}</span> : <StatusPill status={c.status} />}
                <span className="muted" style={{ fontSize: 14 }}>
                  {!approved
                    ? c.status === "pending" ? "A curator will review your application within a few days." : c.status === "waitlist" ? "You're on the waitlist. We'll email you when it goes live." : "Your application wasn't approved this time."
                    : c.listed ? "Approved companies can see your card." : "Hidden from the directory until you turn it back on."}
                </span>
              </div>
            </div>
            <Link href="/me/edit" className="btn btn-outline btn-md">Edit profile and links</Link>
          </div>

          <div className="layout-side-wide" style={{ gridTemplateColumns: "minmax(0, 1fr) 380px" }}>
            <div className="stack" style={{ gap: 24, minWidth: 0 }}>
              <section className="panel">
                <div className="row between wrapflex" style={{ gap: 12 }}>
                  <h2 style={{ fontSize: 22 }}>Intro requests</h2>
                  <span className="muted" style={{ fontSize: 14 }}>Both sides have to say yes. Your email is only shared when you accept.</span>
                </div>
                {reqs.length === 0 ? (
                  <div className="muted" style={{ padding: 28, textAlign: "center", border: "1px dashed var(--line-strong)", borderRadius: 10, fontSize: 14 }}>
                    {approved ? "No requests yet. They land here and in your inbox." : "Requests start once your profile is approved."}
                  </div>
                ) : (
                  <div className="stack" style={{ gap: 12 }}>
                    {reqs.map((r) => (
                      <div key={r.id} className="stack" style={{ gap: 12, padding: 20, border: "1px solid var(--line)", borderRadius: 10 }}>
                        <div className="row between wrapflex" style={{ gap: 12, alignItems: "flex-start" }}>
                          <div className="row" style={{ gap: 12 }}>
                            <span className="avatar av-dark" style={{ width: 40, height: 40, borderRadius: 8, fontSize: 12 }}>{initials(r.company).slice(0, 2)}</span>
                            <div className="stack" style={{ gap: 2 }}>
                              <strong style={{ fontSize: 15 }}>{r.company}</strong>
                              <span className="muted" style={{ fontSize: 13 }}>{r.role}</span>
                            </div>
                          </div>
                          <StatusPill status={r.status} />
                        </div>
                        <p style={{ fontSize: 14, lineHeight: 1.55, padding: "12px 14px", background: "var(--warm)", borderRadius: 8 }}>“{r.note}”</p>
                        {r.status === "pending" ? (
                          <form action={answerIntroAsCandidate} className="row wrapflex" style={{ gap: 10 }}>
                            <input type="hidden" name="intro_id" value={r.id} />
                            <button type="submit" name="answer" value="accept" className="btn btn-red btn-md">Accept intro</button>
                            <button type="submit" name="answer" value="decline" className="btn btn-soft btn-md">Decline</button>
                            <span className="muted" style={{ fontSize: 13, marginLeft: "auto" }}>Expires in {daysLeft(r.expires_at)} days</span>
                          </form>
                        ) : r.status === "accepted" ? (
                          <span className="muted" style={{ fontSize: 13 }}>Intro email sent to you both on {shortDate(r.answered_at)}. Reply all to get going.</span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              <section className="panel">
                <h2 style={{ fontSize: 22 }}>Visibility</h2>
                <div className="stack">
                  <Toggle
                    title="Listed in the directory"
                    text="Turn off to pause. You stay approved, companies can't see you, open requests stay open."
                    on={c.listed}
                    action={setListed}
                    name="listed"
                  />
                  <Toggle
                    title="Anonymous mode"
                    text="Shows your initials, hides your current company, title and socials. Your name is revealed only when you accept an intro."
                    on={c.anonymous}
                    action={setAnonymous}
                    name="anonymous"
                  />
                  <div className="row between wrapflex" style={{ gap: 16, padding: "16px 0" }}>
                    <div className="stack" style={{ gap: 3, maxWidth: 520 }}>
                      <strong style={{ fontSize: 15 }}>Availability</strong>
                      <span className="hint">Shown on your card. Change it anytime.</span>
                    </div>
                    <form action={setAvailability} className="row wrapflex" style={{ gap: 6 }}>
                      {AVAILABILITY.map((o) => (
                        <button key={o.value} type="submit" name="availability" value={o.value} className={`btn btn-xs ${c.availability === o.value ? "btn-dark" : "btn-soft"}`}>{o.label}</button>
                      ))}
                    </form>
                  </div>
                </div>
              </section>
            </div>

            <aside className="stack" style={{ gap: 24 }}>
              <section className="panel">
                <span className="mono eyebrow">Your card right now</span>
                <div className="row" style={{ gap: 12 }}>
                  <span className={`avatar ${c.anonymous ? "av-dark" : "av-tint"}`} style={{ width: 48, height: 48, fontSize: 16 }}>{initials(c.name)}</span>
                  <div className="stack" style={{ gap: 2 }}>
                    <strong style={{ fontSize: 15 }}>{c.anonymous ? `${initials(c.name).split("").join(". ")}. (anonymous)` : c.name}</strong>
                    <span className="muted" style={{ fontSize: 13 }}>{c.anonymous ? label(c.roles[0]) : `${c.current_title} at ${c.current_company}`}</span>
                  </div>
                </div>
                <span style={{ fontSize: 14 }}>{c.headline}</span>
                <div className="wrapflex" style={{ gap: 6 }}>
                  {labels(c.location_intent, LOCATIONS).map((l) => <span key={l} className="pill">{l}</span>)}
                  <span className="pill">{label(c.seniority, SENIORITY)}</span>
                  <AvailabilityPill value={c.availability} />
                </div>
              </section>

              <section className="panel panel-tight">
                <span className="mono muted">Activity</span>
                <div className="stack muted" style={{ gap: 8, fontSize: 14 }}>
                  <span><strong style={{ color: "var(--ink)" }}>{label(c.status)}</strong>{c.approved_at ? ` on ${shortDate(c.approved_at)}` : ""}</span>
                  <span><strong style={{ color: "var(--ink)" }}>{reqs.length}</strong> intro requests received</span>
                  <span><strong style={{ color: "var(--ink)" }}>{acceptedN}</strong> accepted</span>
                </div>
              </section>

              <section className="panel panel-tight" style={{ borderColor: "var(--red-line)" }}>
                <strong style={{ fontSize: 15 }}>Delete profile</strong>
                <span className="hint">Removes you from the directory and the database. Open requests are cancelled. This can&apos;t be undone.</span>
                <form action={deleteProfile} className="stack" style={{ gap: 10 }}>
                  <input className="input input-sm" name="confirm" type="text" placeholder="Type DELETE to confirm" aria-label="Type DELETE to confirm" />
                  <button type="submit" className="btn btn-danger btn-md" style={{ alignSelf: "flex-start" }}>Delete my profile</button>
                </form>
              </section>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}

function Toggle({ title, text, on, action, name }: { title: string; text: string; on: boolean; action: (fd: FormData) => Promise<void>; name: string }) {
  return (
    <div className="row between wrapflex" style={{ gap: 16, padding: "16px 0", borderBottom: "1px solid var(--line)" }}>
      <div className="stack" style={{ gap: 3, maxWidth: 520 }}>
        <strong style={{ fontSize: 15 }}>{title}</strong>
        <span className="hint">{text}</span>
      </div>
      <form action={action}>
        <input type="hidden" name={name} value={on ? "no" : "yes"} />
        <button type="submit" className={`sw ${on ? "on" : "off"}`} aria-label={`${on ? "Turn off" : "Turn on"} ${title.toLowerCase()}`} aria-pressed={on}><span /></button>
      </form>
    </div>
  );
}
