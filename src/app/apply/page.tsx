import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ApplicationForm } from "@/components/ApplicationForm";
import { getViewer } from "@/lib/auth";
import { submitApplication } from "./actions";

export const metadata: Metadata = { title: "Apply" };

export default async function ApplyPage() {
  const viewer = await getViewer();
  if (viewer?.candidate) redirect("/me");
  return (
    <div className="stack" style={{ minHeight: "100vh" }}>
      <Header viewer={viewer} items={[{ href: "/companies", label: "For companies", hideMobile: true }]} />
      <main style={{ padding: "64px 0 96px" }}>
        <div className="wrap stack" style={{ gap: 40 }}>
          <div className="stack" style={{ gap: 14, maxWidth: 720 }}>
            <span className="mono eyebrow">Candidate application</span>
            <h1 className="h1" style={{ fontSize: 48, lineHeight: 1.05 }}>Apply once. Get discovered.</h1>
            <p className="muted" style={{ fontSize: 17, lineHeight: 1.55 }}>
              One form. A curator reviews it within a few days. If approved, your profile is shown only to approved hiring companies, and every intro needs your yes.
            </p>
          </div>
          <div className="layout-side">
            <ApplicationForm action={submitApplication} mode="apply" />
            <aside className="panel bg-warm" style={{ gap: 16 }}>
              <span className="mono eyebrow">What happens next</span>
              <ol className="stack" style={{ margin: 0, paddingLeft: 20, gap: 12, fontSize: 15, lineHeight: 1.5 }}>
                <li>A curator reads your proof of work. Usually within a few days.</li>
                <li>You get an email: approved, waitlisted, or not this time.</li>
                <li>Approved profiles appear in the gated directory. Only approved companies can browse.</li>
                <li>Companies request intros. You accept or decline from your inbox.</li>
              </ol>
              <div className="stack" style={{ gap: 8, borderTop: "1px solid var(--line)", paddingTop: 16 }}>
                <strong style={{ fontSize: 14 }}>The bar</strong>
                <span className="hint">Public DevRel-type work: talks, content, docs, demos or a community you ran. Engineers with a track record of talks or content count too.</span>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
