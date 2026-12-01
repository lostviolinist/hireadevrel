import Link from "next/link";
import { label, LOCATIONS, SENIORITY } from "@/lib/options";
import { timeAgo } from "@/lib/format";
import { AvailabilityPill } from "./Pills";

export type DirectoryProfile = {
  id: string;
  anonymous: boolean;
  display_name: string;
  headline: string;
  current_company: string | null;
  current_title: string | null;
  roles: string[];
  seniority: string;
  location_intent: string[];
  open_to_relocating: boolean;
  current_city: string;
  work_authorization: string;
  focus_areas: string[];
  proof_of_work: { url: string; label?: string }[];
  socials: Record<string, string>;
  pay_min: number | null;
  pay_max: number | null;
  availability: string;
  earliest_start: string | null;
  approved_at: string | null;
};

export function initialsOf(p: DirectoryProfile): string {
  return p.display_name.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase();
}

export function ProfileCard({ p }: { p: DirectoryProfile }) {
  return (
    <Link href={`/directory/${p.id}`} className="card">
      <div className="row" style={{ gap: 14 }}>
        <span className={`avatar ${p.anonymous ? "av-dark" : "av-tint"}`} style={{ width: 48, height: 48, fontSize: 16 }}>{initialsOf(p)}</span>
        <div className="stack" style={{ gap: 2, minWidth: 0 }}>
          <strong className="ellipsis" style={{ fontSize: 16 }}>
            {p.display_name}
            {p.anonymous ? <span className="muted" style={{ fontWeight: 400, fontSize: 13 }}> (anonymous)</span> : null}
          </strong>
          <span className="muted" style={{ fontSize: 13 }}>{label(p.roles[0])}{p.current_title ? ` · ${p.current_title}` : ""}</span>
        </div>
      </div>
      <span style={{ fontSize: 15, lineHeight: 1.45 }}>{p.headline}</span>
      <div className="wrapflex" style={{ gap: 6 }}>
        {p.location_intent.map((l) => <span key={l} className="pill">{label(l, LOCATIONS)}</span>)}
        <span className="pill">{label(p.seniority, SENIORITY)}</span>
      </div>
      <div className="row between wrapflex" style={{ gap: 8, borderTop: "1px solid var(--line)", paddingTop: 12 }}>
        <AvailabilityPill value={p.availability} />
        <span className="muted" style={{ fontSize: 12 }}>{p.approved_at ? `Added ${timeAgo(p.approved_at).toLowerCase()}` : ""}</span>
      </div>
    </Link>
  );
}
