import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { effectiveStatus } from "@/lib/intros";
import { one } from "@/lib/format";

export type AdminIntroRow = {
  id: string;
  company: string;
  company_user: string;
  candidate: string;
  candidate_id: string;
  candidate_loc: string[];
  role: string;
  note: string;
  status: string;
  created_at: string;
  answered_at: string | null;
  expires_at: string;
};

/** Every intro request with both sides resolved. Curator only (caller checks). */
export async function allIntroRows(): Promise<AdminIntroRow[]> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("intro_requests")
    .select("id, role, note, status, created_at, answered_at, expires_at, candidate_id, companies(name), company_users(name), candidates(name, location_intent)")
    .order("created_at", { ascending: false });
  return (data ?? []).map((r) => {
    const co = one<{ name: string }>(r.companies);
    const cu = one<{ name: string }>(r.company_users);
    const ca = one<{ name: string; location_intent: string[] }>(r.candidates);
    return {
      id: r.id,
      company: co?.name ?? "",
      company_user: cu?.name ?? "",
      candidate: ca?.name ?? "(deleted)",
      candidate_id: r.candidate_id,
      candidate_loc: ca?.location_intent ?? [],
      role: r.role,
      note: r.note,
      status: effectiveStatus(r),
      created_at: r.created_at,
      answered_at: r.answered_at,
      expires_at: r.expires_at,
    };
  });
}
