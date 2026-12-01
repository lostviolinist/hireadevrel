"use server";

import { revalidatePath } from "next/cache";
import { getViewer } from "@/lib/auth";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { emailIntroRequest } from "@/lib/email";

export type IntroState = { error?: string; sent?: boolean } | null;

const MAX_OPEN = 10;

export async function requestIntro(_prev: IntroState, fd: FormData): Promise<IntroState> {
  const viewer = await getViewer();
  if (!viewer?.companyUser || viewer.companyUser.company_status !== "approved") return { error: "Only approved companies can request intros." };

  const candidateId = String(fd.get("candidate_id") ?? "");
  const role = String(fd.get("role") ?? "").trim().slice(0, 160);
  const note = String(fd.get("note") ?? "").trim().slice(0, 1500);
  if (!candidateId || !role || note.length < 20) return { error: "Pick a role and write a real note (at least a sentence)." };

  // The directory view only returns people this company may see.
  const supabase = await createClient();
  const { data: visible } = await supabase.from("directory_profiles").select("id").eq("id", candidateId).maybeSingle();
  if (!visible) return { error: "That profile isn't available." };

  const admin = createAdminClient();
  const [{ data: company }, { count: openCount }, { data: dupe }] = await Promise.all([
    admin.from("companies").select("name, intro_cap").eq("id", viewer.companyUser.company_id).single(),
    admin
      .from("intro_requests")
      .select("id", { count: "exact", head: true })
      .eq("company_id", viewer.companyUser.company_id)
      .eq("status", "pending")
      .gt("expires_at", new Date().toISOString()),
    admin
      .from("intro_requests")
      .select("id")
      .eq("company_id", viewer.companyUser.company_id)
      .eq("candidate_id", candidateId)
      .in("status", ["pending", "accepted"])
      .gt("expires_at", new Date(Date.now() - 1000 * 60 * 60 * 24 * 90).toISOString())
      .limit(1)
      .maybeSingle(),
  ]);
  if (!company) return { error: "Company not found." };
  const cap = company.intro_cap ?? MAX_OPEN;
  if ((openCount ?? 0) >= cap) return { error: `You have ${cap} open requests. Wait for answers before sending more.` };
  if (dupe) return { error: "You already have an open or accepted request with this person." };

  const { data: intro, error } = await admin
    .from("intro_requests")
    .insert({ company_id: viewer.companyUser.company_id, company_user_id: viewer.companyUser.id, candidate_id: candidateId, role, note })
    .select("token, expires_at")
    .single();
  if (error || !intro) {
    console.error(error);
    return { error: "Couldn't send the request. Try again." };
  }

  const { data: cand } = await admin.from("candidates").select("name, email").eq("id", candidateId).single();
  if (cand) {
    await emailIntroRequest({ to: cand.email, candidateName: cand.name, company: company.name, role, note, token: intro.token, expiresInDays: 7 });
  }
  revalidatePath(`/directory/${candidateId}`);
  revalidatePath("/company");
  return { sent: true };
}
