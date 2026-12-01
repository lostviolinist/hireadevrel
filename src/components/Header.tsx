import Link from "next/link";
import { Logo } from "./Logo";
import type { Viewer } from "@/lib/auth";

type NavItem = { href: string; label: string; hideMobile?: boolean };

export function Header({
  viewer,
  current,
  tag,
  items,
}: {
  viewer: Viewer | null;
  current?: string;
  tag?: string;
  items?: NavItem[];
}) {
  const nav: NavItem[] = items ?? defaultNav(viewer);
  return (
    <header style={{ borderBottom: "1px solid var(--line)", background: "#fff" }}>
      <div className="wrap-wide row between wrapflex" style={{ gap: 16, minHeight: 72 }}>
        <div className="row wrapflex" style={{ gap: 40 }}>
          <Logo tag={tag} />
          <nav className="row wrapflex" style={{ gap: 24 }}>
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className={`navlink${current === n.href ? " on" : ""}${n.hideMobile ? " hide-m" : ""}`}>
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="row" style={{ gap: 16 }}>
          {viewer ? (
            <>
              <span className="hide-m muted" style={{ fontSize: 14 }}>
                {viewer.companyUser ? `${viewer.companyUser.company_name} · ${viewer.companyUser.company_status}` : viewer.email}
              </span>
              <form action="/auth/signout" method="post">
                <button type="submit" className="btn btn-soft btn-xs">Log out</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="navlink">Log in</Link>
              <Link href="/apply" className="btn btn-red btn-sm">Apply as DevRel</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function defaultNav(viewer: Viewer | null): NavItem[] {
  if (!viewer) {
    return [
      { href: "/#how", label: "How it works", hideMobile: true },
      { href: "/companies", label: "For companies", hideMobile: true },
    ];
  }
  const items: NavItem[] = [];
  if (viewer.isCurator) {
    items.push({ href: "/curator", label: "Review queue" }, { href: "/curator/intros", label: "Intro requests" });
  }
  if (viewer.companyUser) {
    items.push({ href: "/directory", label: "Directory" }, { href: "/company", label: "My intro requests" });
  } else if (viewer.isCurator) {
    items.push({ href: "/directory", label: "Directory", hideMobile: true });
  }
  if (viewer.candidate) {
    items.push({ href: "/me", label: "My profile" }, { href: "/me/edit", label: "Edit profile", hideMobile: true });
  }
  return items;
}
