import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { allIntroRows } from "@/lib/intro-rows";
import { labels, LOCATIONS } from "@/lib/options";

const cell = (v: string | null | undefined) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export async function GET() {
  const viewer = await getViewer();
  if (!viewer?.isCurator) return new NextResponse("Forbidden", { status: 403 });
  const rows = await allIntroRows();
  const header = ["id", "company", "requested_by", "candidate", "candidate_locations", "role", "note", "status", "requested_at", "answered_at", "expires_at"];
  const lines = [header.join(",")];
  for (const r of rows) {
    lines.push([r.id, r.company, r.company_user, r.candidate, labels(r.candidate_loc, LOCATIONS).join("; "), r.role, r.note, r.status, r.created_at, r.answered_at, r.expires_at].map(cell).join(","));
  }
  const today = new Date().toISOString().slice(0, 10);
  return new NextResponse(lines.join("\n") + "\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="intro-requests-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
