import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function ApplyThanks() {
  return (
    <div className="stack" style={{ minHeight: "100vh" }}>
      <Header viewer={null} />
      <main style={{ padding: "96px 0" }}>
        <div className="wrap stack" style={{ gap: 20, maxWidth: 640 }}>
          <span className="mono eyebrow">Application received</span>
          <h1 className="h1" style={{ fontSize: 48, lineHeight: 1.05 }}>Thanks. A human will read it.</h1>
          <p className="muted" style={{ fontSize: 17, lineHeight: 1.55 }}>
            You&apos;ll get an email within a few days: approved, waitlisted, or not this time. Nothing is shown to anyone until it&apos;s approved.
          </p>
          <p className="muted" style={{ fontSize: 15, lineHeight: 1.55 }}>
            Need to change something? <Link href="/login">Log in</Link> with the same email and edit your application any time.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
