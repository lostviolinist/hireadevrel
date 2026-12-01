import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getViewer } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

async function counts(): Promise<{ profiles: number; companies: number } | null> {
  try {
    const { data } = await createAdminClient().rpc("public_counts").single();
    const d = data as { profiles: number; companies: number } | null;
    return d ? { profiles: Number(d.profiles), companies: Number(d.companies) } : null;
  } catch {
    return null;
  }
}

export default async function Home() {
  const [viewer, c] = await Promise.all([getViewer(), counts()]);
  return (
    <div className="stack" style={{ minHeight: "100vh" }}>
      <Header viewer={viewer} />

      <section style={{ padding: "88px 0 64px" }}>
        <div className="wrap hero-grid">
          <div className="stack" style={{ gap: 24 }}>
            <span className="mono eyebrow">Curated DevRel talent collective</span>
            <h1 className="h1" style={{ fontSize: 64, lineHeight: 1.02, fontWeight: 700 }}>The DevRels companies DM about, in one place.</h1>
            <p className="muted" style={{ fontSize: 20, lineHeight: 1.5, maxWidth: 560 }}>
              A vetted list of developer relations people. Companies browse, filter by where they&apos;ll work, and request intros. Candidates say yes or no.
            </p>
            <div className="row wrapflex" style={{ gap: 12, paddingTop: 8 }}>
              <Link href="/apply" className="btn btn-red">I&apos;m DevRel, get discovered</Link>
              <Link href="/companies" className="btn btn-outline">I&apos;m hiring DevRel</Link>
            </div>
            {c ? (
              <div className="row wrapflex muted" style={{ gap: 20, paddingTop: 8, fontSize: 14 }}>
                <span className="row" style={{ gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--red)", display: "inline-block" }} />
                  <strong style={{ color: "var(--ink)" }}>{c.profiles}</strong> approved DevRels
                </span>
                <span className="row" style={{ gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--ink)", display: "inline-block" }} />
                  <strong style={{ color: "var(--ink)" }}>{c.companies}</strong> hiring companies
                </span>
              </div>
            ) : null}
          </div>

          <div className="stack" style={{ gap: 14 }}>
            <SampleCard initials="PN" name="Priya N." avail="Actively looking" red headline="Developer advocate · AI infra · 5 yrs" pills={["SF in-person", "Hybrid", "Senior"]} shadow />
            <SampleCard initials="MO" name="M. O." anon avail="Open to offers" headline="DevRel engineer · databases · 8 yrs" pills={["Remote only", "Staff"]} offset={40} dark />
            <SampleCard initials="JT" name="Jordan T." avail="Actively looking" red headline="Community lead · frontend · 4 yrs" pills={["NYC in-person", "Mid"]} offset={80} />
          </div>
        </div>
      </section>

      <section style={{ background: "var(--ink)", color: "#fff", padding: "40px 0" }}>
        <div className="wrap row between wrapflex" style={{ gap: 32 }}>
          <p style={{ fontSize: 18, lineHeight: 1.5, maxWidth: 720 }}>
            Companies want DevRel hires and DevRel people want new roles, but they can&apos;t find each other. Job boards only list jobs. This makes the referral network searchable.
          </p>
          <span className="mono" style={{ color: "var(--red-line)" }}>Started from one tweet and ~200 DMs</span>
        </div>
      </section>

      <section id="how" style={{ padding: "96px 0" }}>
        <div className="wrap stack" style={{ gap: 40 }}>
          <div className="stack" style={{ gap: 12, maxWidth: 640 }}>
            <span className="mono eyebrow">How it works</span>
            <h2 style={{ fontSize: 40, lineHeight: 1.1 }}>Three steps. A human in every one.</h2>
          </div>
          <div className="three" style={{ gap: 24 }}>
            <Step n="01" title="Apply once" text="DevRels fill in one proof-of-work profile: talks, content, demos, communities run. Where you'll work is a required field, never a guess." />
            <Step n="02" title="Get approved" text="A curator reviews every profile and every company. No agencies, no tire-kickers, nothing listed without consent." />
            <Step n="03" title="Accept intros" text="Companies request an intro with a role and a note. You accept or decline by email. One email introduces both sides." />
          </div>
        </div>
      </section>

      <section className="bg-warm" style={{ padding: "80px 0", borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}>
        <div className="wrap hero-grid">
          <div className="stack" style={{ gap: 16 }}>
            <span className="mono eyebrow">Location up front</span>
            <h2 style={{ fontSize: 36, lineHeight: 1.15 }}>Filter by where people will actually work.</h2>
            <p className="muted" style={{ fontSize: 17, lineHeight: 1.55, maxWidth: 520 }}>
              Most candidates want remote. Some roles are SF in-person only. Every profile says which, so nobody wastes an intro.
            </p>
          </div>
          <div className="wrapflex" style={{ gap: 12 }}>
            {["SF in-person", "NYC in-person", "Hybrid", "Remote only", "Other city", "Open to relocating"].map((l, i) => (
              <span key={l} className={`pill${i === 0 ? " pill-red" : ""}`} style={{ height: 48, padding: "0 20px", fontSize: 16 }}>{l}</span>
            ))}
          </div>
        </div>
      </section>

      <section style={{ padding: "96px 0" }}>
        <div className="wrap stack" style={{ gap: 40 }}>
          <div className="stack" style={{ gap: 12, maxWidth: 640 }}>
            <span className="mono eyebrow">Principles</span>
            <h2 style={{ fontSize: 40, lineHeight: 1.1 }}>Built for the people on the list.</h2>
          </div>
          <div className="four">
            <Principle title="Curated, not open" text="A person approves every profile and every company." />
            <Principle title="You control visibility" text="Anonymous mode, pause anytime, delete anytime. Intros need both sides to say yes." />
            <Principle title="Proof of work over resumes" text="Talks, content, demos and communities run. At least three links." />
            <Principle title="No contact details shown" text="Emails are only shared inside an accepted intro. Never sold, never exported." />
          </div>
        </div>
      </section>

      <section style={{ background: "var(--red)", color: "#fff", padding: "88px 0" }}>
        <div className="wrap row between wrapflex" style={{ gap: 32 }}>
          <div className="stack" style={{ gap: 12, maxWidth: 640 }}>
            <span className="mono" style={{ color: "var(--red-line)" }}>For companies</span>
            <h2 style={{ fontSize: 40, lineHeight: 1.1, color: "#fff" }}>Hiring DevRel? Request access.</h2>
            <p style={{ fontSize: 17, lineHeight: 1.55, color: "#fde3e4" }}>
              Tell us the role, location and pay range. Once approved, browse the directory and request intros. Free at launch.
            </p>
          </div>
          <Link href="/companies" className="btn btn-white" style={{ height: 56, padding: "0 28px" }}>Request company access</Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}

function Step({ n, title, text }: { n: string; title: string; text: string }) {
  return (
    <div className="panel" style={{ gap: 16 }}>
      <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 40, color: "var(--red)", lineHeight: 1 }}>{n}</span>
      <h3 style={{ fontSize: 22 }}>{title}</h3>
      <p className="muted" style={{ lineHeight: 1.55, fontSize: 15 }}>{text}</p>
    </div>
  );
}

function Principle({ title, text }: { title: string; text: string }) {
  return (
    <div className="stack" style={{ gap: 10, paddingTop: 20, borderTop: "2px solid var(--red)" }}>
      <h3 style={{ fontSize: 18 }}>{title}</h3>
      <p className="muted" style={{ lineHeight: 1.55, fontSize: 15 }}>{text}</p>
    </div>
  );
}

function SampleCard(p: { initials: string; name: string; anon?: boolean; avail: string; red?: boolean; headline: string; pills: string[]; offset?: number; dark?: boolean; shadow?: boolean }) {
  return (
    <div className="panel" style={{ flexDirection: "row", gap: 16, alignItems: "flex-start", marginLeft: p.offset ?? 0, boxShadow: p.shadow ? "0 12px 32px rgba(20,20,20,0.08)" : undefined }}>
      <span className={`avatar ${p.dark ? "av-dark" : "av-tint"}`} style={{ width: 52, height: 52, fontSize: 18 }}>{p.initials}</span>
      <div className="stack" style={{ gap: 6, flex: 1, minWidth: 0 }}>
        <div className="row between wrapflex" style={{ gap: 12 }}>
          <strong style={{ fontSize: 16 }}>{p.name}{p.anon ? <span className="muted" style={{ fontWeight: 400, fontSize: 13 }}> (anonymous)</span> : null}</strong>
          <span className={`pill${p.red ? " pill-red" : ""}`}>{p.avail}</span>
        </div>
        <span style={{ fontSize: 15 }}>{p.headline}</span>
        <div className="wrapflex" style={{ gap: 6 }}>{p.pills.map((x) => <span key={x} className="pill">{x}</span>)}</div>
      </div>
    </div>
  );
}
