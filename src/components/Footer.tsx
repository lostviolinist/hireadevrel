import Link from "next/link";

export function Footer() {
  return (
    <footer style={{ padding: "40px 0", borderTop: "1px solid var(--line)", marginTop: "auto", background: "#fff" }}>
      <div className="wrap row between wrapflex" style={{ gap: 24 }}>
        <div className="row" style={{ gap: 10 }}>
          <span style={{ display: "inline-block", width: 20, height: 20, borderRadius: 4, background: "var(--red)" }} />
          <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 16 }}>hire a devrel</span>
          <span className="muted" style={{ fontSize: 14 }}>· hireadevrel.com</span>
        </div>
        <nav className="row wrapflex" style={{ gap: 24 }}>
          <Link href="/apply" className="navlink" style={{ fontSize: 14 }}>Apply</Link>
          <Link href="/companies" className="navlink" style={{ fontSize: 14 }}>For companies</Link>
          <Link href="/login" className="navlink" style={{ fontSize: 14 }}>Log in</Link>
          <a href="https://x.com/henloitsjoyce" className="navlink" style={{ fontSize: 14 }}>X</a>
        </nav>
      </div>
    </footer>
  );
}
