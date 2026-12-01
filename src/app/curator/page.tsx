import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { StatusPill } from "@/components/Pills";
import { requireCurator } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { FOCUS, LOCATIONS, ROLES, SENIORITY, WORK_AUTH, AVAILABILITY, label, labels } from "@/lib/options";
import { initials, payRange, timeAgo } from "@/lib/format";
import { decideCandidate, decideCompany, saveCandidateNotes, saveCompanyNotes } from "./actions";

export const metadata: Metadata = { title: "Review queue" };

type SP = { kind?: string; status?: string; id?: string; saved?: string };

export default async function CuratorPage({ searchParams }: { searchParams: Promise<SP> }) {
  const viewer = await requireCurator();
  const sp = await searchParams;
  const kind = sp.kind === "companies" ? "companies" : "candidates";
  const tab = sp.status && ["pending", "approved", "waitlist", "declined"].includes(sp.status) ? sp.status : "";
  const admin = createAdminClient();

  const [{ data: cands }, { data: cos }, { data: cus }] = await Promise.all([
    admin.from("candidates").select("*").order("created_at", { ascending: false }),
    admin.from("companies").select("*").order("created_at", { ascending: false }),
    admin.from("company_users").select("company_id, name, email, title"),
  ]);
  const candidates = cands ?? [];
  const companies = (cos ?? []).map((c) => ({ ...c, users: (cus ?? []).filter((u) => u.company_id === c.id) }));
  const count = (list: { status: string }[], s: string) => list.filter((x) => x.status === s).length;

  const list = kind === "candidates" ? candidates : companies;
  const filtered = tab ? list.filter((x) => x.status === tab) : list;
  const selectedId = sp.id && filtered.some((x) => x.id === sp.id) ? sp.id : filtered[0]?.id;
  const href = (patch: Partial<SP>) => {
    const p = new URLSearchParams();
    const merged = { kind, status: tab, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    return "/curator?" + p.toString();
  };

  return (
    <div className="stack bg-warm" style={{ minHeight: "100vh" }}>
      <Header viewer={viewer} current="/curator" tag="Curator" />
      <main style={{ padding: "40px 0 80px" }}>
        <div className="wrap-wide stack" style={{ gap: 28 }}>
          <div className="row between wrapflex" style={{ gap: 24, alignItems: "flex-end" }}>
            <div className="stack" style={{ gap: 8 }}>
              <span className="mono eyebrow">Review queue</span>
              <h1 className="h1" style={{ fontSize: 40, lineHeight: 1.05 }}>{kind === "candidates" ? "Applications" : "Company access requests"}</h1>
            </div>
            <div className="row wrapflex" style={{ gap: 12 }}>
              <div className="stat"><span className="mono muted">Pending</span><strong>{count(list, "pending")}</strong></div>
              <div className="stat"><span className="mono muted">Approved</span><strong>{count(list, "approved")}</strong></div>
              <div className="stat"><span className="mono muted">Waitlist</span><strong>{count(list, "waitlist")}</strong></div>
            </div>
          </div>

          <div className="row wrapflex" style={{ gap: 8 }}>
            <Link href="/curator?kind=candidates" className={`tab${kind === "candidates" ? " on" : ""}`}>Candidates <span style={{ opacity: 0.7, marginLeft: 6 }}>· {count(candidates, "pending")}</span></Link>
            <Link href="/curator?kind=companies" className={`tab${kind === "companies" ? " on" : ""}`}>Companies <span style={{ opacity: 0.7, marginLeft: 6 }}>· {count(companies, "pending")}</span></Link>
            <span style={{ width: 1, height: 24, background: "var(--line)", margin: "0 8px" }} />
            {[["", "All"], ["pending", "Pending"], ["approved", "Approved"], ["waitlist", "Waitlist"], ["declined", "Declined"]].map(([v, l]) => (
              <Link key={v} href={href({ status: v, id: "" })} className={`tab${tab === v ? " on" : ""}`}>{l}</Link>
            ))}
          </div>

          <div className="layout-list">
            <div className="panel" style={{ padding: 0, gap: 0, overflow: "hidden" }}>
              {filtered.length === 0 ? <div className="muted" style={{ padding: 28, textAlign: "center", fontSize: 14 }}>Nothing here.</div> : null}
              {kind === "candidates"
                ? (filtered as typeof candidates).map((c) => (
                    <Link key={c.id} href={href({ id: c.id })} className={`listitem${selectedId === c.id ? " on" : ""}`}>
                      <span className="avatar av-tint" style={{ width: 40, height: 40, fontSize: 14 }}>{initials(c.name)}</span>
                      <span className="stack" style={{ gap: 3, flex: 1, minWidth: 0 }}>
                        <span className="row between" style={{ gap: 8 }}><strong style={{ fontSize: 15 }}>{c.name}</strong><StatusPill status={c.status} /></span>
                        <span className="muted ellipsis" style={{ fontSize: 13 }}>{c.headline}</span>
                        <span className="muted" style={{ fontSize: 12 }}>{labels(c.location_intent, LOCATIONS).join(", ")} · {timeAgo(c.created_at)}</span>
                      </span>
                    </Link>
                  ))
                : (filtered as typeof companies).map((c) => (
                    <Link key={c.id} href={href({ id: c.id })} className={`listitem${selectedId === c.id ? " on" : ""}`}>
                      <span className="avatar av-dark" style={{ width: 40, height: 40, borderRadius: 8, fontSize: 12 }}>{initials(c.name).slice(0, 2)}</span>
                      <span className="stack" style={{ gap: 3, flex: 1, minWidth: 0 }}>
                        <span className="row between" style={{ gap: 8 }}><strong style={{ fontSize: 15 }}>{c.name}</strong><StatusPill status={c.status} /></span>
                        <span className="muted ellipsis" style={{ fontSize: 13 }}>{labels(c.roles_hiring, ROLES).join(", ")}</span>
                        <span className="muted" style={{ fontSize: 12 }}>{labels(c.locations, LOCATIONS).join(", ")} · {timeAgo(c.created_at)}</span>
                      </span>
                    </Link>
                  ))}
            </div>

            <div className="stack" style={{ gap: 20, minWidth: 0 }}>
              {sp.saved ? <div className="notice">Saved.</div> : null}
              {kind === "candidates" ? <CandidateDetail c={candidates.find((x) => x.id === selectedId)} /> : <CompanyDetail c={companies.find((x) => x.id === selectedId)} />}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

type Cand = {
  id: string; name: string; email: string; headline: string; current_company: string; current_title: string; roles: string[]; seniority: string;
  location_intent: string[]; open_to_relocating: boolean; current_city: string; work_authorization: string; focus_areas: string[];
  proof_of_work: { url: string; label?: string }[]; socials: Record<string, string>; pay_min: number | null; pay_max: number | null;
  availability: string; earliest_start: string | null; note_to_curator: string | null; status: string; tier: string | null; curator_tags: string[];
  curator_notes: string | null; listed: boolean; anonymous: boolean; created_at: string;
};

function CandidateDetail({ c }: { c?: Cand }) {
  if (!c) return <div className="panel muted">Select an application.</div>;
  const tagRoles = c.curator_tags.filter((t) => t.startsWith("role:")).map((t) => t.slice(5));
  const tagFocus = c.curator_tags.filter((t) => t.startsWith("focus:")).map((t) => t.slice(6));
  return (
    <>
      <div className="panel" style={{ gap: 20 }}>
        <div className="row between wrapflex" style={{ gap: 16, alignItems: "flex-start" }}>
          <div className="stack" style={{ gap: 6 }}>
            <div className="row wrapflex" style={{ gap: 12 }}><h2 style={{ fontSize: 28 }}>{c.name}</h2><StatusPill status={c.status} />{c.anonymous ? <span className="pill">anonymous</span> : null}{!c.listed ? <span className="pill pill-grey">paused</span> : null}</div>
            <span style={{ fontSize: 16 }}>{c.headline}</span>
            <span className="muted" style={{ fontSize: 14 }}>{c.current_title} at {c.current_company} · {c.current_city} · applied {timeAgo(c.created_at).toLowerCase()} · {c.email}</span>
          </div>
          {c.status === "approved" ? <Link href={`/directory/${c.id}`} className="btn btn-soft btn-sm">Preview as company</Link> : null}
        </div>
        <div className="wrapflex" style={{ gap: 8 }}>
          {labels(c.location_intent, LOCATIONS).map((l) => <span key={l} className="pill">{l}</span>)}
          {c.open_to_relocating ? <span className="pill">Open to relocating</span> : null}
          <span className="pill">{label(c.seniority, SENIORITY)}</span>
          {labels(c.roles, ROLES).map((l) => <span key={l} className="pill">{l}</span>)}
          <span className="pill">{label(c.work_authorization, WORK_AUTH)}</span>
          <span className="pill">{label(c.availability, AVAILABILITY)}</span>
        </div>
        <div className="two" style={{ gap: 24 }}>
          <div className="stack" style={{ gap: 10 }}>
            <span className="mono eyebrow">Proof of work</span>
            {c.proof_of_work.map((w, i) => (
              <a key={i} className="linkrow" style={{ padding: "10px 12px", fontSize: 14 }} href={w.url} target="_blank" rel="noopener noreferrer">
                <span className="ellipsis">{w.label ? `${w.label} · ` : ""}{w.url}</span>
              </a>
            ))}
          </div>
          <div className="stack">
            <div className="kv" style={{ fontSize: 14 }}><span className="muted">Focus</span><span>{labels(c.focus_areas, FOCUS).join(", ")}</span></div>
            <div className="kv" style={{ fontSize: 14 }}><span className="muted">Pay range</span><span>{payRange(c.pay_min, c.pay_max) || "—"}</span></div>
            <div className="kv" style={{ fontSize: 14 }}><span className="muted">Earliest start</span><span>{c.earliest_start ?? "—"}</span></div>
            <div className="kv" style={{ fontSize: 14 }}><span className="muted">Socials</span><span>{Object.entries(c.socials ?? {}).map(([k, v]) => `${k}: ${v}`).join(" · ") || "—"}</span></div>
            <div className="kv" style={{ fontSize: 14 }}><span className="muted">Note to curator</span><span style={{ flexBasis: "100%", lineHeight: 1.5 }}>{c.note_to_curator ?? "—"}</span></div>
          </div>
        </div>
      </div>

      <form action={saveCandidateNotes} className="panel" style={{ borderColor: "var(--ink)", gap: 20 }}>
        <input type="hidden" name="id" value={c.id} />
        <div className="stack" style={{ gap: 4 }}>
          <span className="mono eyebrow">Curator tags</span>
          <span className="hint">Private. Companies never see tier.</span>
        </div>
        <div className="stack" style={{ gap: 12 }}>
          <div className="row wrapflex" style={{ gap: 12 }}>
            <span style={{ fontSize: 13, fontWeight: 600, width: 72 }}>Tier</span>
            {["A", "B", "C"].map((t) => <label key={t} className="check" style={{ height: 34 }}><input type="radio" name="tier" value={t} defaultChecked={c.tier === t} /> Tier {t}</label>)}
            <label className="check" style={{ height: 34 }}><input type="radio" name="tier" value="" defaultChecked={!c.tier} /> None</label>
          </div>
          <div className="row wrapflex" style={{ gap: 12 }}>
            <span style={{ fontSize: 13, fontWeight: 600, width: 72 }}>Role type</span>
            {ROLES.map((o) => <label key={o.value} className="check" style={{ height: 34 }}><input type="checkbox" name="tag_role" value={o.value} defaultChecked={tagRoles.includes(o.value)} /> {o.label}</label>)}
          </div>
          <div className="row wrapflex" style={{ gap: 12 }}>
            <span style={{ fontSize: 13, fontWeight: 600, width: 72 }}>Focus</span>
            {FOCUS.map((o) => <label key={o.value} className="check" style={{ height: 34 }}><input type="checkbox" name="tag_focus" value={o.value} defaultChecked={tagFocus.includes(o.value)} /> {o.label}</label>)}
          </div>
        </div>
        <div className="field">
          <label className="label" htmlFor="notes">Private notes</label>
          <textarea className="input" id="notes" name="notes" defaultValue={c.curator_notes ?? ""} placeholder="Strong talks, Discord is real. Good fit for the two SF AI infra roles." />
        </div>
        <button type="submit" className="btn btn-soft btn-md" style={{ alignSelf: "flex-start" }}>Save tags and notes</button>
      </form>

      <form action={decideCandidate} className="panel" style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <input type="hidden" name="id" value={c.id} />
        <button type="submit" name="status" value="approved" className="btn btn-dark btn-md" disabled={c.status === "approved"}>Approve and email</button>
        <button type="submit" name="status" value="waitlist" className="btn btn-soft btn-md" disabled={c.status === "waitlist"}>Waitlist</button>
        <button type="submit" name="status" value="declined" className="btn btn-red-o btn-md" disabled={c.status === "declined"}>Decline</button>
        <span className="muted" style={{ fontSize: 13, marginLeft: "auto" }}>The decision email goes out automatically.</span>
      </form>
    </>
  );
}

type Co = {
  id: string; name: string; website: string; roles_hiring: string[]; locations: string[]; seniority: string | null; pay_min: number | null; pay_max: number | null;
  job_link: string; about: string | null; status: string; intro_cap: number; curator_notes: string | null; created_at: string;
  users: { name: string; email: string; title: string | null }[];
};

function CompanyDetail({ c }: { c?: Co }) {
  if (!c) return <div className="panel muted">Select a request.</div>;
  return (
    <>
      <div className="panel" style={{ gap: 20 }}>
        <div className="stack" style={{ gap: 6 }}>
          <div className="row wrapflex" style={{ gap: 12 }}><h2 style={{ fontSize: 28 }}>{c.name}</h2><StatusPill status={c.status} /></div>
          <a href={c.website} target="_blank" rel="noopener noreferrer" style={{ fontSize: 14 }}>{c.website}</a>
          <span className="muted" style={{ fontSize: 14 }}>requested {timeAgo(c.created_at).toLowerCase()}</span>
        </div>
        <div className="stack">
          <div className="kv" style={{ fontSize: 14 }}><span className="muted">Contact</span><span>{c.users.map((u) => `${u.name}${u.title ? ` (${u.title})` : ""} · ${u.email}`).join("; ")}</span></div>
          <div className="kv" style={{ fontSize: 14 }}><span className="muted">Roles</span><span>{labels(c.roles_hiring, ROLES).join(", ")}</span></div>
          <div className="kv" style={{ fontSize: 14 }}><span className="muted">Location</span><span>{labels(c.locations, LOCATIONS).join(", ")}</span></div>
          <div className="kv" style={{ fontSize: 14 }}><span className="muted">Seniority</span><span>{label(c.seniority, SENIORITY) || "—"}</span></div>
          <div className="kv" style={{ fontSize: 14 }}><span className="muted">Pay range</span><span>{payRange(c.pay_min, c.pay_max) || "—"}</span></div>
          <div className="kv" style={{ fontSize: 14 }}><span className="muted">Job link</span><a href={c.job_link} target="_blank" rel="noopener noreferrer">{c.job_link}</a></div>
          <div className="kv" style={{ fontSize: 14 }}><span className="muted">About DevRel there</span><span style={{ flexBasis: "100%", lineHeight: 1.5 }}>{c.about ?? "—"}</span></div>
        </div>
      </div>

      <form action={saveCompanyNotes} className="panel" style={{ borderColor: "var(--ink)" }}>
        <input type="hidden" name="id" value={c.id} />
        <div className="two">
          <div className="field">
            <label className="label" htmlFor="intro_cap">Open intro request cap</label>
            <input className="input" id="intro_cap" name="intro_cap" type="number" min={0} max={100} defaultValue={c.intro_cap} />
          </div>
        </div>
        <div className="field">
          <label className="label" htmlFor="cnotes">Private notes</label>
          <textarea className="input" id="cnotes" name="notes" defaultValue={c.curator_notes ?? ""} />
        </div>
        <button type="submit" className="btn btn-soft btn-md" style={{ alignSelf: "flex-start" }}>Save</button>
      </form>

      <form action={decideCompany} className="panel" style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
        <input type="hidden" name="id" value={c.id} />
        <button type="submit" name="status" value="approved" className="btn btn-dark btn-md" disabled={c.status === "approved"}>Approve and email</button>
        <button type="submit" name="status" value="waitlist" className="btn btn-soft btn-md" disabled={c.status === "waitlist"}>Waitlist</button>
        <button type="submit" name="status" value="declined" className="btn btn-red-o btn-md" disabled={c.status === "declined"}>Decline</button>
        <span className="muted" style={{ fontSize: 13, marginLeft: "auto" }}>The decision email goes out automatically.</span>
      </form>
    </>
  );
}
