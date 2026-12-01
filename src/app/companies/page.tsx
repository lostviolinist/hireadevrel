import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CompanyForm } from "@/components/CompanyForm";
import { getViewer } from "@/lib/auth";
import { requestAccess } from "./actions";

export const metadata: Metadata = { title: "For companies" };

export default async function CompaniesPage() {
  const viewer = await getViewer();
  if (viewer?.companyUser) redirect(viewer.companyUser.company_status === "approved" ? "/directory" : "/company");
  return (
    <div className="stack" style={{ minHeight: "100vh" }}>
      <Header viewer={viewer} items={[{ href: "/apply", label: "For DevRels", hideMobile: true }]} />
      <main style={{ padding: "64px 0 96px" }}>
        <div className="wrap stack" style={{ gap: 40 }}>
          <div className="stack" style={{ gap: 14, maxWidth: 720 }}>
            <span className="mono eyebrow">Company access</span>
            <h1 className="h1" style={{ fontSize: 48, lineHeight: 1.05 }}>Hiring DevRel? Request access.</h1>
            <p className="muted" style={{ fontSize: 17, lineHeight: 1.55 }}>
              Tell us about the role. A curator approves hiring companies with a real open DevRel role. Once you&apos;re in, browse the directory, filter by location, and request intros. Free at launch.
            </p>
          </div>
          <div className="layout-side" style={{ gridTemplateColumns: "minmax(0, 1fr) 360px" }}>
            <CompanyForm action={requestAccess} />
            <aside className="panel" style={{ background: "var(--ink)", color: "#fff", borderColor: "var(--ink)", gap: 20 }}>
              <span className="mono" style={{ color: "var(--red-line)" }}>What you get</span>
              <ul className="stack" style={{ margin: 0, paddingLeft: 20, gap: 12, fontSize: 15, lineHeight: 1.5 }}>
                <li>A gated directory of vetted DevRel people, newest first.</li>
                <li>Filters for location, role type, seniority, focus area and availability.</li>
                <li>Intro requests: pick a role, write a note, the candidate says yes or no.</li>
                <li>On accept, one email introduces both sides.</li>
              </ul>
              <div className="stack" style={{ gap: 8, borderTop: "1px solid #3a3836", paddingTop: 20 }}>
                <strong style={{ fontSize: 14 }}>The rules</strong>
                <span style={{ fontSize: 13, lineHeight: 1.5, color: "var(--muted-on-dark)" }}>
                  Each company has a cap on open intro requests. Unanswered requests expire after a week. No contact details are shown until an intro is accepted. No bulk export.
                </span>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
