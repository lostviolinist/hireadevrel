import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StatusPill } from "@/components/Pills";
import { createAdminClient } from "@/lib/supabase/server";
import { effectiveStatus } from "@/lib/intros";
import { daysLeft, one } from "@/lib/format";
import { answerByToken } from "./actions";

export default async function IntroByToken({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ a?: string; r?: string }> }) {
  const { token } = await params;
  const sp = await searchParams;
  if (!/^[a-f0-9]{48}$/.test(token)) notFound();

  const admin = createAdminClient();
  const { data: intro } = await admin
    .from("intro_requests")
    .select("id, role, note, status, expires_at, candidates(name), companies(name)")
    .eq("token", token)
    .maybeSingle();
  if (!intro) notFound();
  const status = effectiveStatus(intro);
  const company = one<{ name: string }>(intro.companies)?.name ?? "A company";
  const cand = one<{ name: string }>(intro.candidates)?.name ?? "";
  const first = cand.split(" ")[0];
  const wants = sp.a === "decline" ? "decline" : "accept";

  return (
    <div className="stack bg-warm" style={{ minHeight: "100vh" }}>
      <Header viewer={null} items={[]} />
      <main style={{ padding: "72px 0 96px" }}>
        <div className="wrap stack" style={{ gap: 24, maxWidth: 640 }}>
          <span className="mono eyebrow">Intro request · for {first}</span>
          <h1 className="h1" style={{ fontSize: 40, lineHeight: 1.05 }}>{company} wants an intro</h1>
          <div className="panel" style={{ gap: 14 }}>
            <div className="row between wrapflex" style={{ gap: 12 }}>
              <strong style={{ fontSize: 16 }}>{intro.role}</strong>
              <StatusPill status={status} />
            </div>
            <p style={{ fontSize: 15, lineHeight: 1.55, padding: "12px 14px", background: "var(--warm)", borderRadius: 8 }}>“{intro.note}”</p>
            {status === "pending" ? (
              <form action={answerByToken} className="stack" style={{ gap: 12 }}>
                <input type="hidden" name="token" value={token} />
                <div className="row wrapflex" style={{ gap: 10 }}>
                  <button type="submit" name="answer" value="accept" className={`btn ${wants === "accept" ? "btn-red" : "btn-soft"}`}>Accept intro</button>
                  <button type="submit" name="answer" value="decline" className={`btn ${wants === "decline" ? "btn-red-o" : "btn-soft"}`}>Decline</button>
                </div>
                <span className="hint">Accept and one email introduces you both. Decline and they&apos;re told no, with no reason given. Expires in {daysLeft(intro.expires_at)} days.</span>
              </form>
            ) : (
              <p className="muted" style={{ fontSize: 15, lineHeight: 1.55 }}>
                {status === "accepted"
                  ? "You accepted. The intro email went to you both. Reply all to get going."
                  : status === "declined"
                    ? "You declined. The company was told no, with no reason given."
                    : status === "expired"
                      ? "This request expired. Unanswered requests close after a week."
                      : "This request was cancelled."}
              </p>
            )}
          </div>
          <p className="muted" style={{ fontSize: 14 }}>
            See every request, pause your profile, or go anonymous in <Link href="/me">your profile</Link>.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
