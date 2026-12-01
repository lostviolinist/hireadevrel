import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getViewer, homeFor } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const viewer = await getViewer();
  const { next, error } = await searchParams;
  if (viewer) redirect(next && next.startsWith("/") ? next : homeFor(viewer));
  return (
    <div className="stack" style={{ minHeight: "100vh" }}>
      <Header viewer={null} />
      <main style={{ padding: "96px 0" }}>
        <div className="wrap stack" style={{ gap: 28 }}>
          <div className="stack" style={{ gap: 12, maxWidth: 560 }}>
            <span className="mono eyebrow">Log in</span>
            <h1 className="h1" style={{ fontSize: 44, lineHeight: 1.05 }}>No passwords. Just a link.</h1>
            <p className="muted" style={{ fontSize: 16, lineHeight: 1.55 }}>Candidates, companies and the curator all log in the same way.</p>
          </div>
          {error === "link" ? (
            <div className="error" style={{ maxWidth: 480 }} role="alert">
              That link didn&apos;t work. It may have expired, been used already, or been opened in a different browser than the one you requested it from. Request a new one below.
            </div>
          ) : null}
          <LoginForm next={next ?? "/"} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
