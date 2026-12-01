import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { emailIntroAccepted, emailIntroDeclined } from "@/lib/email";

export type IntroRow = {
  id: string;
  company_id: string;
  company_user_id: string;
  candidate_id: string;
  role: string;
  note: string;
  status: string;
  token: string;
  expires_at: string;
  created_at: string;
  answered_at: string | null;
};

/** Pending but past its expiry reads as expired. */
export function effectiveStatus(r: { status: string; expires_at: string }): string {
  if (r.status === "pending" && new Date(r.expires_at).getTime() < Date.now()) return "expired";
  return r.status;
}

/**
 * Records a candidate's answer and sends the emails. Caller has already checked that the
 * person answering is allowed to (owns the profile, or holds the emailed token).
 */
export async function answerIntro(introId: string, answer: "accepted" | "declined"): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  const { data: intro } = await admin.from("intro_requests").select("*").eq("id", introId).maybeSingle();
  if (!intro) return { ok: false, error: "This request no longer exists." };
  const status = effectiveStatus(intro);
  if (status !== "pending") return { ok: false, error: `This request was already ${status}.` };

  const { error } = await admin
    .from("intro_requests")
    .update({ status: answer, answered_at: new Date().toISOString() })
    .eq("id", introId)
    .eq("status", "pending");
  if (error) return { ok: false, error: "Couldn't save your answer. Try again." };

  const [{ data: cand }, { data: cu }, { data: co }] = await Promise.all([
    admin.from("candidates").select("name, email, anonymous").eq("id", intro.candidate_id).single(),
    admin.from("company_users").select("name, email").eq("id", intro.company_user_id).single(),
    admin.from("companies").select("name").eq("id", intro.company_id).single(),
  ]);
  if (!cand || !cu || !co) return { ok: true };

  if (answer === "accepted") {
    await emailIntroAccepted({
      candidateEmail: cand.email,
      candidateName: cand.name,
      companyUserEmail: cu.email,
      companyUserName: cu.name,
      company: co.name,
      role: intro.role,
      note: intro.note,
    });
  } else {
    const displayName = cand.anonymous ? cand.name.split(/\s+/).map((w: string) => w[0]!.toUpperCase() + ".").join(" ") : cand.name;
    await emailIntroDeclined({ to: cu.email, companyUserName: cu.name, displayName, role: intro.role });
  }
  return { ok: true };
}
