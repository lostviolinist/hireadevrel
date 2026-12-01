import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { AvailabilityPill } from "@/components/Pills";
import { initialsOf, type DirectoryProfile } from "@/components/ProfileCard";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { label, labels, LOCATIONS, ROLES, SENIORITY, FOCUS, WORK_AUTH } from "@/lib/options";
import { daysLeft, payRange } from "@/lib/format";
import { effectiveStatus } from "@/lib/intros";
import { IntroPanel } from "./IntroPanel";

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const viewer = await requireViewer(`/directory/${id}`);
  const approvedCompany = viewer.companyUser?.company_status === "approved";
  if (!approvedCompany && !viewer.isCurator) redirect(viewer.companyUser ? "/company" : "/");

  const supabase = await createClient();
  const { data } = await supabase.from("directory_profiles").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const p = data as DirectoryProfile;

  let openCount = 0;
  let cap = 10;
  let existing: { status: string; role: string; days: number } | null = null;
  let roleIdeas: string[] = [];
  if (viewer.companyUser) {
    const [{ data: open }, { data: mine }, { data: co }] = await Promise.all([
      supabase.from("intro_requests").select("id").eq("company_id", viewer.companyUser.company_id).eq("status", "pending").gt("expires_at", new Date().toISOString()),
      supabase.from("intro_requests").select("status, role, expires_at, created_at").eq("company_id", viewer.companyUser.company_id).eq("candidate_id", id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("companies").select("intro_cap, roles_hiring, locations, pay_min, pay_max").eq("id", viewer.companyUser.company_id).maybeSingle(),
    ]);
    openCount = open?.length ?? 0;
    cap = co?.intro_cap ?? 10;
    if (mine) {
      const st = effectiveStatus(mine);
      if (st === "pending" || st === "accepted") existing = { status: st, role: mine.role, days: daysLeft(mine.expires_at) };
    }
    if (co) {
      const loc = labels(co.locations ?? [], LOCATIONS).join(" / ");
      const pay = payRange(co.pay_min, co.pay_max);
      roleIdeas = labels(co.roles_hiring ?? [], ROLES).map((r) => [r, loc, pay].filter(Boolean).join(" · "));
    }
  }

  const firstName = p.anonymous ? "They" : p.display_name.split(" ")[0]!;
  const socials = Object.entries(p.socials ?? {});

  return (
    <div className="stack bg-warm" style={{ minHeight: "100vh" }}>
      <Header viewer={viewer} current="/directory" />
      <main style={{ padding: "40px 0 80px" }}>
        <div className="wrap stack" style={{ gap: 28 }}>
          <Link href="/directory" className="row" style={{ fontSize: 14, fontWeight: 500, textDecoration: "none", gap: 6, alignSelf: "flex-start" }}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>
            Back to directory
          </Link>

          <div className="layout-side-wide">
            <div className="stack" style={{ gap: 24, minWidth: 0 }}>
              <div className="panel" style={{ gap: 22 }}>
                <div className="row wrapflex" style={{ gap: 20, alignItems: "flex-start" }}>
                  <span className={`avatar ${p.anonymous ? "av-dark" : "av-tint"}`} style={{ width: 80, height: 80, fontSize: 26 }}>{initialsOf(p)}</span>
                  <div className="stack" style={{ gap: 8, flex: 1, minWidth: 240 }}>
                    <div className="row wrapflex" style={{ gap: 12 }}>
                      <h1 style={{ fontSize: 34, lineHeight: 1.05 }}>{p.display_name}</h1>
                      {p.anonymous ? <span className="pill pill-dark">Anonymous until intro</span> : null}
                      <AvailabilityPill value={p.availability} large />
                    </div>
                    <p style={{ fontSize: 18, lineHeight: 1.4 }}>{p.headline}</p>
                    <span className="muted" style={{ fontSize: 14 }}>
                      {p.anonymous ? "Current company hidden" : `${p.current_title} at ${p.current_company}`} · {p.current_city}
                    </span>
                  </div>
                </div>
                <div className="wrapflex" style={{ gap: 8 }}>
                  {labels(p.location_intent, LOCATIONS).map((l) => <span key={l} className="pill pill-lg">{l}</span>)}
                  {p.open_to_relocating ? <span className="pill pill-lg">Open to relocating</span> : null}
                  <span className="pill pill-lg">{label(p.seniority, SENIORITY)}</span>
                  <span className="pill pill-lg">{label(p.work_authorization, WORK_AUTH)}</span>
                </div>
              </div>

              <div className="panel">
                <div className="stack" style={{ gap: 4 }}>
                  <span className="mono eyebrow">Proof of work</span>
                  <h2 style={{ fontSize: 22 }}>What they&apos;ve shipped</h2>
                </div>
                <div className="stack" style={{ gap: 10 }}>
                  {p.proof_of_work.map((w, i) => (
                    <a key={i} className="linkrow" href={w.url} target="_blank" rel="noopener noreferrer">
                      <span className="ico"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg></span>
                      <span className="stack" style={{ gap: 2, minWidth: 0 }}>
                        <strong className="ellipsis" style={{ fontSize: 15 }}>{w.label || hostOf(w.url)}</strong>
                        <span className="muted ellipsis" style={{ fontSize: 13 }}>{w.url}</span>
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="panel">
                <h2 style={{ fontSize: 22 }}>Details</h2>
                <div className="stack">
                  <div className="kv"><span className="muted">Roles wanted</span><span>{labels(p.roles, ROLES).join(", ")}</span></div>
                  <div className="kv"><span className="muted">Focus areas</span><span>{labels(p.focus_areas, FOCUS).join(", ")}</span></div>
                  {p.pay_min != null || p.pay_max != null ? <div className="kv"><span className="muted">Base salary range</span><span>{payRange(p.pay_min, p.pay_max)}</span></div> : null}
                  {p.earliest_start ? <div className="kv"><span className="muted">Earliest start</span><span>{p.earliest_start}</span></div> : null}
                  {socials.length > 0 ? (
                    <div className="kv"><span className="muted">Socials</span><span className="row" style={{ gap: 14 }}>{socials.map(([k, v]) => <a key={k} href={socialHref(k, v)} target="_blank" rel="noopener noreferrer">{socialLabel(k)}</a>)}</span></div>
                  ) : null}
                </div>
              </div>
            </div>

            <aside className="stack" style={{ gap: 16, position: "sticky", top: 24 }}>
              {viewer.companyUser ? (
                <IntroPanel candidateId={p.id} firstName={firstName} roles={roleIdeas} openCount={openCount} cap={cap} existing={existing} />
              ) : (
                <div className="panel notice">You&apos;re viewing as the curator. Only company accounts can request intros.</div>
              )}
              <div className="panel" style={{ gap: 10 }}>
                <span className="mono muted">Privacy</span>
                <span className="muted" style={{ fontSize: 14, lineHeight: 1.5 }}>No contact details are shown. Profiles are not indexed by search engines. Export is off.</span>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}

function hostOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
}

function socialLabel(k: string) {
  return { x: "X", linkedin: "LinkedIn", github: "GitHub", youtube: "YouTube" }[k] ?? k;
}

function socialHref(k: string, v: string): string {
  if (/^https?:\/\//i.test(v)) return v;
  const h = v.replace(/^@/, "");
  if (k === "x") return `https://x.com/${h}`;
  if (k === "github") return h.includes("/") ? `https://${h}` : `https://github.com/${h}`;
  if (k === "youtube") return h.includes("/") ? `https://${h}` : `https://youtube.com/@${h}`;
  return `https://${h}`;
}
