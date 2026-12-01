import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function LoginSent() {
  return (
    <div className="stack" style={{ minHeight: "100vh" }}>
      <Header viewer={null} />
      <main style={{ padding: "96px 0" }}>
        <div className="wrap stack" style={{ gap: 16, maxWidth: 560 }}>
          <span className="mono eyebrow">Check your email</span>
          <h1 className="h1" style={{ fontSize: 44, lineHeight: 1.05 }}>Your link is on its way.</h1>
          <p className="muted" style={{ fontSize: 16, lineHeight: 1.55 }}>Open it on this device to log in. It expires in an hour. If it doesn&apos;t arrive, check spam, then try again.</p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
