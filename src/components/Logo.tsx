import Link from "next/link";

export function Logo({ tag }: { tag?: string }) {
  return (
    <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none", color: "var(--ink)" }}>
      <span style={{ display: "inline-block", width: 28, height: 28, borderRadius: 6, background: "var(--red)", position: "relative" }}>
        <span style={{ position: "absolute", left: 8, top: 8, width: 12, height: 12, background: "#fff", borderRadius: 2 }} />
      </span>
      <span style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 20, letterSpacing: "-0.02em" }}>hire a devrel</span>
      {tag ? <span className="mono eyebrow" style={{ marginLeft: 4 }}>{tag}</span> : null}
    </Link>
  );
}
