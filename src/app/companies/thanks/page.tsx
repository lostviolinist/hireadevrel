import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function CompanyThanks() {
  return (
    <div className="stack" style={{ minHeight: "100vh" }}>
      <Header viewer={null} />
      <main style={{ padding: "96px 0" }}>
        <div className="wrap stack" style={{ gap: 20, maxWidth: 640 }}>
          <span className="mono eyebrow">Request received</span>
          <h1 className="h1" style={{ fontSize: 48, lineHeight: 1.05 }}>Thanks. You&apos;ll hear back within a day.</h1>
          <p className="muted" style={{ fontSize: 17, lineHeight: 1.55 }}>
            The curator checks that it&apos;s a real open DevRel role with its location and pay range stated. Once approved, you get an email with a link to the directory.
          </p>
          <p className="muted" style={{ fontSize: 15, lineHeight: 1.55 }}>
            <Link href="/login">Log in</Link> with your work email any time to see the status.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
