import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <div className="stack" style={{ minHeight: "100vh" }}>
      <Header viewer={null} />
      <main style={{ padding: "96px 0" }}>
        <div className="wrap stack" style={{ gap: 16, maxWidth: 560 }}>
          <span className="mono eyebrow">404</span>
          <h1 className="h1" style={{ fontSize: 44, lineHeight: 1.05 }}>Nothing here.</h1>
          <p className="muted" style={{ fontSize: 16 }}>Profiles are private, so a link may have stopped working. <Link href="/">Back to the start</Link>.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
