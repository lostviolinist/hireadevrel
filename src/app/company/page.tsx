import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StatusPill } from "@/components/Pills";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { effectiveStatus } from "@/lib/intros";
import { shortDate, daysLeft } from "@/lib/format";
import { labels, LOCATIONS, ROLES } from "@/lib/options";

export const metadata: Metadata = { title: "My intro requests" };

export default async function CompanyPage() {
  const viewer = await requireViewer("/company");
  if (!viewer.companyUser) redirect(viewer.candidate ? "/me" : "/companies");
  const cu = viewer.companyUser;
  const supabase = await createClient();
  const [{ data: co }, { data: intros }] = await Promise.all([
    supabase.from("companies").select("*").eq("id", cu.company_id).single(),
    supabase
      .from("intro_requests")
      .select("id, candidate_id, role, note, status, expires_at, created_at, answered_at")
      .eq("company_id", cu.company_id)
      .order("created_at", { ascending: false }),
  ]);
  const approved = cu.company_status === "approved";
  const reqs = (intros ?? []).map((r) => ({ ...r, status: effectiveStatus(r) }));
  const names = new Map<string, string>();
  if (reqs.length) {
    const ids = [...new Set(reqs.map((r) => r.candidate_id))];
    const { data: vis } = await supabase.from("directory_profiles").select("id, display_name").in("id", ids);
    for (const v of vis ?? []) names.set(v.id, v.display_name);
  }
  const open = reqs.filter((r) => r.status === "pending").length;
  const acceptedN = reqs.filter((r) => r.status === "accepted").length;

  return (
    <div className="stack bg-warm" style={{ minHeight: "100vh" }}>
      <Header viewer={viewer} current="/company" />
      <main style={{ padding: "48px 0 80px" }}>
        <div className="wrap stack" style={{ gap: 28 }}>
          <div className="row between wrapflex" style={{ gap: 24, alignItems: "flex-end" }}>
            <div className="stack" style={{ gap: 8 }}>
              <span className="mono eyebrow">{cu.company_name}</span>
              <h1 className="h1" style={{ fontSize: 40, lineHeight: 1.05 }}>{approved ? "Your intro requests" : "Access request"}</h1>
              <div className="row wrapflex" style={{ gap: 10 }}>
                <StatusPill status={cu.company_status} />
                <span className="muted" style={{ fontSize: 14 }}>
                  {approved ? "Approved. Browse the directory and request intros." : cu.company_status === "pending" ? "A curator will answer within a day." : cu.company_status === "waitlist" ? "On the waitlist. We'll email you when access opens." : "Not approved this time."}
                </span>
              </div>
            </div>
            {approved ? <Link href="/directory" className="btn btn-red btn-md">Open the directory</Link> : null}
          </div>

          {co ? (
            <div className="panel panel-tight">
              <span className="mono muted">What you told us</span>
              <div className="stack">
                <div className="kv" style={{ fontSize: 14 }}><span className="muted">Roles</span><span>{labels(co.roles_hiring, ROLES).join(", ")}</span></div>
                <div className="kv" style={{ fontSize: 14 }}><span className="muted">Location</span><span>{labels(co.locations, LOCATIONS).join(", ")}</span></div>
                <div className="kv" style={{ fontSize: 14 }}><span className="muted">Job link</span><a href={co.job_link} target="_blank" rel="noopener noreferrer">{co.job_link}</a></div>
              </div>
            </div>
          ) : null}

          {approved ? (
            <>
              <div className="row wrapflex" style={{ gap: 12 }}>
                <div className="stat"><span className="mono muted">Open</span><strong style={{ color: "var(--red)" }}>{open} / {co?.intro_cap ?? 10}</strong></div>
                <div className="stat"><span className="mono muted">Accepted</span><strong>{acceptedN}</strong></div>
                <div className="stat"><span className="mono muted">Sent</span><strong>{reqs.length}</strong></div>
              </div>
              <div className="tablebox">
                <table>
                  <thead><tr><th>Candidate</th><th>Role</th><th>Status</th><th>Sent</th><th>Answered</th><th></th></tr></thead>
                  <tbody>
                    {reqs.length === 0 ? (
                      <tr><td colSpan={6} className="muted" style={{ textAlign: "center", padding: 32 }}>No requests yet. Find someone in the directory and request an intro.</td></tr>
                    ) : reqs.map((r) => (
                      <tr key={r.id}>
                        <td><Link href={`/directory/${r.candidate_id}`} style={{ color: "var(--ink)", fontWeight: 500, textDecoration: "none" }}>{names.get(r.candidate_id) ?? "Profile no longer listed"}</Link></td>
                        <td style={{ maxWidth: 280 }}><span className="ellipsis" style={{ display: "block" }}>{r.role}</span></td>
                        <td><StatusPill status={r.status} /></td>
                        <td className="muted" style={{ whiteSpace: "nowrap" }}>{shortDate(r.created_at)}</td>
                        <td className="muted" style={{ whiteSpace: "nowrap" }}>{r.status === "pending" ? `expires in ${daysLeft(r.expires_at)}d` : shortDate(r.answered_at)}</td>
                        <td style={{ textAlign: "right" }}>{names.has(r.candidate_id) ? <Link href={`/directory/${r.candidate_id}`} className="btn btn-soft btn-xs">View</Link> : null}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  );
}
