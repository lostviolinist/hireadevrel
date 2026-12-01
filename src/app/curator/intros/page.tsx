import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { StatusPill } from "@/components/Pills";
import { requireCurator } from "@/lib/auth";
import { allIntroRows } from "@/lib/intro-rows";
import { labels, LOCATIONS } from "@/lib/options";
import { daysLeft, shortDate } from "@/lib/format";
import { cancelIntro } from "../actions";

export const metadata: Metadata = { title: "Intro requests" };

export default async function CuratorIntros({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const viewer = await requireCurator("/curator/intros");
  const sp = await searchParams;
  const rows = await allIntroRows();
  const tab = sp.status ?? "";
  const q = (sp.q ?? "").trim().toLowerCase();
  const shown = rows.filter((r) => (!tab || r.status === tab) && (!q || r.company.toLowerCase().includes(q) || r.candidate.toLowerCase().includes(q)));
  const accepted = rows.filter((r) => r.status === "accepted").length;
  const answered = rows.filter((r) => r.status === "accepted" || r.status === "declined").length;
  const pending = rows.filter((r) => r.status === "pending").length;
  const expiringSoon = rows.filter((r) => r.status === "pending" && daysLeft(r.expires_at) <= 2).length;
  const href = (patch: { status?: string; q?: string }) => {
    const p = new URLSearchParams();
    const m = { status: tab, q, ...patch };
    for (const [k, v] of Object.entries(m)) if (v) p.set(k, v);
    const s = p.toString();
    return "/curator/intros" + (s ? `?${s}` : "");
  };

  return (
    <div className="stack bg-warm" style={{ minHeight: "100vh" }}>
      <Header viewer={viewer} current="/curator/intros" tag="Curator" />
      <main style={{ padding: "40px 0 80px" }}>
        <div className="wrap-wide stack" style={{ gap: 28 }}>
          <div className="row between wrapflex" style={{ gap: 24, alignItems: "flex-end" }}>
            <div className="stack" style={{ gap: 8 }}>
              <span className="mono eyebrow">Admin</span>
              <h1 className="h1" style={{ fontSize: 40, lineHeight: 1.05 }}>Intro requests</h1>
              <span className="muted" style={{ fontSize: 14 }}>Every request, both sides, and where it stands. The number that matters is accepted.</span>
            </div>
            <div className="row wrapflex" style={{ gap: 12 }}>
              <div className="stat"><span className="mono muted">Requested</span><strong>{rows.length}</strong></div>
              <div className="stat" style={{ borderColor: "var(--ink)" }}><span className="mono muted">Accepted</span><strong>{accepted}</strong></div>
              <div className="stat"><span className="mono muted">Accept rate</span><strong>{answered ? Math.round((accepted / answered) * 100) + "%" : "—"}</strong></div>
              <div className="stat"><span className="mono muted">Pending</span><strong style={{ color: "var(--red)" }}>{pending}</strong></div>
            </div>
          </div>

          <div className="row between wrapflex" style={{ gap: 16 }}>
            <div className="row wrapflex" style={{ gap: 8 }}>
              {[["", "All"], ["pending", "Pending"], ["accepted", "Accepted"], ["declined", "Declined"], ["expired", "Expired"], ["cancelled", "Cancelled"]].map(([v, l]) => (
                <Link key={v} href={href({ status: v })} className={`tab${tab === v ? " on" : ""}`}>{l}</Link>
              ))}
            </div>
            <div className="row wrapflex" style={{ gap: 10 }}>
              <form method="get" action="/curator/intros" className="row" style={{ gap: 8 }}>
                {tab ? <input type="hidden" name="status" value={tab} /> : null}
                <input className="input input-sm" type="search" name="q" defaultValue={q} placeholder="Search company or candidate" aria-label="Search intro requests" style={{ width: 260 }} />
              </form>
              <a href="/curator/intros/export" className="btn btn-dark btn-md">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" /></svg>
                Export CSV
              </a>
            </div>
          </div>

          <div className="tablebox">
            <table>
              <thead><tr><th>Company</th><th>Candidate</th><th>Role</th><th>Status</th><th>Requested</th><th>Answered</th><th></th></tr></thead>
              <tbody>
                {shown.length === 0 ? <tr><td colSpan={7} className="muted" style={{ textAlign: "center", padding: 32 }}>No intro requests yet.</td></tr> : null}
                {shown.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.company}</strong><span className="muted" style={{ display: "block", fontSize: 12 }}>{r.company_user}</span></td>
                    <td><Link href={`/curator?kind=candidates&id=${r.candidate_id}`} style={{ color: "var(--ink)", fontWeight: 500, textDecoration: "none" }}>{r.candidate}</Link><span className="muted" style={{ display: "block", fontSize: 12 }}>{labels(r.candidate_loc, LOCATIONS).join(", ")}</span></td>
                    <td style={{ maxWidth: 260 }}><span className="ellipsis" style={{ display: "block" }} title={r.note}>{r.role}</span></td>
                    <td><StatusPill status={r.status} /></td>
                    <td className="muted" style={{ whiteSpace: "nowrap" }}>{shortDate(r.created_at)}</td>
                    <td className="muted" style={{ whiteSpace: "nowrap" }}>{r.status === "pending" ? `expires in ${daysLeft(r.expires_at)}d` : shortDate(r.answered_at)}</td>
                    <td style={{ textAlign: "right" }}>
                      {r.status === "pending" ? (
                        <form action={cancelIntro}><input type="hidden" name="id" value={r.id} /><button type="submit" className="btn btn-soft btn-xs">Cancel</button></form>
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="three">
            <div className="panel panel-tight"><span className="mono muted">Expiring</span><strong style={{ fontSize: 15 }}>{expiringSoon} pending {expiringSoon === 1 ? "request expires" : "requests expire"} in the next 48 hours</strong><span className="hint">Unanswered requests expire after a week.</span></div>
            <div className="panel panel-tight"><span className="mono muted">Caps</span><strong style={{ fontSize: 15 }}>Per-company caps are set in the review queue</strong><span className="hint">Open the company under Companies and change its open request cap.</span></div>
            <div className="panel panel-tight"><span className="mono muted">Step in</span><strong style={{ fontSize: 15 }}>Cancel closes a pending request</strong><span className="hint">It stops counting against the company&apos;s cap. Nobody is emailed.</span></div>
          </div>
        </div>
      </main>
    </div>
  );
}
