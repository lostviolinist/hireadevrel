import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { ProfileCard, type DirectoryProfile } from "@/components/ProfileCard";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { AVAILABILITY, FOCUS, LOCATIONS, ROLES, SENIORITY } from "@/lib/options";

export const metadata: Metadata = { title: "Directory" };

type Params = { loc?: string; avail?: string; role?: string; seniority?: string; focus?: string };

export default async function DirectoryPage({ searchParams }: { searchParams: Promise<Params> }) {
  const viewer = await requireViewer("/directory");
  const approvedCompany = viewer.companyUser?.company_status === "approved";
  if (!approvedCompany && !viewer.isCurator) redirect(viewer.companyUser ? "/company" : "/");

  const sp = await searchParams;
  const supabase = await createClient();
  let q = supabase.from("directory_profiles").select("*").order("approved_at", { ascending: false });
  if (sp.loc) q = q.contains("location_intent", [sp.loc]);
  if (sp.avail) q = q.eq("availability", sp.avail);
  if (sp.role) q = q.contains("roles", [sp.role]);
  if (sp.seniority) q = q.eq("seniority", sp.seniority);
  if (sp.focus) q = q.contains("focus_areas", [sp.focus]);
  const [{ data: rows }, { count: total }, { data: open }] = await Promise.all([
    q,
    supabase.from("directory_profiles").select("id", { count: "exact", head: true }),
    viewer.companyUser
      ? supabase.from("intro_requests").select("id, status, expires_at").eq("company_id", viewer.companyUser.company_id).eq("status", "pending").gt("expires_at", new Date().toISOString())
      : Promise.resolve({ data: [] as { id: string }[] }),
  ]);
  const profiles = (rows ?? []) as DirectoryProfile[];
  const openCount = open?.length ?? 0;

  const href = (patch: Partial<Params>) => {
    const p = new URLSearchParams();
    const merged = { ...sp, ...patch };
    for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
    const s = p.toString();
    return "/directory" + (s ? `?${s}` : "");
  };

  return (
    <div className="stack bg-warm" style={{ minHeight: "100vh" }}>
      <Header viewer={viewer} current="/directory" />
      <main style={{ padding: "48px 0 80px" }}>
        <div className="wrap-wide stack" style={{ gap: 32 }}>
          <div className="row between wrapflex" style={{ gap: 24, alignItems: "flex-end" }}>
            <div className="stack" style={{ gap: 10 }}>
              <span className="mono eyebrow">Talent directory</span>
              <h1 className="h1" style={{ fontSize: 40, lineHeight: 1.05 }}>Vetted DevRel people</h1>
              <p className="muted" style={{ fontSize: 15 }}>Only approved companies can see this. No contact details until an intro is accepted. Newest first.</p>
            </div>
            <div className="row wrapflex" style={{ gap: 12 }}>
              <span className="muted" style={{ fontSize: 14 }}><strong style={{ color: "var(--ink)" }}>{profiles.length}</strong> of {total ?? profiles.length} profiles</span>
              {viewer.companyUser ? (
                <span className="row" style={{ gap: 8, height: 40, padding: "0 14px", border: "1px solid var(--line)", borderRadius: 8, background: "#fff", fontSize: 14, fontWeight: 500 }}>
                  Open intro requests: <strong style={{ color: "var(--red)" }}>{openCount} / {viewer.companyUser ? 10 : 0}</strong>
                </span>
              ) : null}
            </div>
          </div>

          <div className="layout-filters">
            <aside className="filters">
              <div className="stack" style={{ gap: 8 }}>
                <span className="mono muted">Location</span>
                <Link href={href({ loc: "" })} className={`fbtn${!sp.loc ? " on" : ""}`}>All locations</Link>
                {LOCATIONS.map((o) => (
                  <Link key={o.value} href={href({ loc: o.value })} className={`fbtn${sp.loc === o.value ? " on" : ""}`}>{o.label}</Link>
                ))}
              </div>
              <div className="stack" style={{ gap: 8 }}>
                <span className="mono muted">Availability</span>
                <Link href={href({ avail: "" })} className={`fbtn${!sp.avail ? " on" : ""}`}>Any availability</Link>
                {AVAILABILITY.filter((o) => o.value !== "not_right_now").map((o) => (
                  <Link key={o.value} href={href({ avail: o.value })} className={`fbtn${sp.avail === o.value ? " on" : ""}`}>{o.label}</Link>
                ))}
              </div>
              <form method="get" action="/directory" className="stack" style={{ gap: 22 }}>
                {sp.loc ? <input type="hidden" name="loc" value={sp.loc} /> : null}
                {sp.avail ? <input type="hidden" name="avail" value={sp.avail} /> : null}
                <div className="stack" style={{ gap: 8 }}>
                  <label className="mono muted" htmlFor="f-role">Role type</label>
                  <select className="input input-sm" id="f-role" name="role" defaultValue={sp.role ?? ""}>
                    <option value="">Any role</option>
                    {ROLES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                <div className="stack" style={{ gap: 8 }}>
                  <label className="mono muted" htmlFor="f-sen">Seniority</label>
                  <select className="input input-sm" id="f-sen" name="seniority" defaultValue={sp.seniority ?? ""}>
                    <option value="">Any seniority</option>
                    {SENIORITY.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                <div className="stack" style={{ gap: 8 }}>
                  <label className="mono muted" htmlFor="f-focus">Focus area</label>
                  <select className="input input-sm" id="f-focus" name="focus" defaultValue={sp.focus ?? ""}>
                    <option value="">Any focus</option>
                    {FOCUS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
                <div className="row" style={{ gap: 8 }}>
                  <button type="submit" className="btn btn-dark btn-sm" style={{ flex: 1 }}>Apply</button>
                  <Link href="/directory" className="btn btn-soft btn-sm" style={{ flex: 1 }}>Clear</Link>
                </div>
              </form>
            </aside>

            <section className="results">
              {profiles.length > 0 ? (
                <div className="grid3">{profiles.map((p) => <ProfileCard key={p.id} p={p} />)}</div>
              ) : (
                <div className="muted" style={{ padding: 48, textAlign: "center", border: "1px dashed var(--line-strong)", borderRadius: 12, fontSize: 15, background: "#fff" }}>
                  No profiles match those filters yet. New people are approved every week.
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
