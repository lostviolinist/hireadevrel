"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/auth";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { parseCandidateForm } from "@/lib/candidate-form";
import { answerIntro } from "@/lib/intros";
import { AVAILABILITY, pickValue } from "@/lib/options";
import type { FormState } from "@/components/ApplicationForm";

async function myCandidate() {
  const viewer = await getViewer();
  if (!viewer?.candidate) redirect("/login?next=/me");
  return { viewer, id: viewer.candidate.id, supabase: await createClient() };
}

export async function setListed(fd: FormData) {
  const { id, supabase } = await myCandidate();
  await supabase.from("candidates").update({ listed: fd.get("listed") === "yes" }).eq("id", id);
  revalidatePath("/me");
}

export async function setAnonymous(fd: FormData) {
  const { id, supabase } = await myCandidate();
  await supabase.from("candidates").update({ anonymous: fd.get("anonymous") === "yes" }).eq("id", id);
  revalidatePath("/me");
}

export async function setAvailability(fd: FormData) {
  const { id, supabase } = await myCandidate();
  const v = pickValue(fd, "availability", AVAILABILITY);
  if (v) await supabase.from("candidates").update({ availability: v }).eq("id", id);
  revalidatePath("/me");
}

export async function answerIntroAsCandidate(fd: FormData) {
  const { id, supabase } = await myCandidate();
  const introId = String(fd.get("intro_id") ?? "");
  const answer = fd.get("answer") === "accept" ? "accepted" : "declined";
  const { data: intro } = await supabase.from("intro_requests").select("id, candidate_id").eq("id", introId).maybeSingle();
  if (!intro || intro.candidate_id !== id) return;
  await answerIntro(intro.id, answer);
  revalidatePath("/me");
}

export async function deleteProfile(fd: FormData) {
  const { viewer, id } = await myCandidate();
  if (String(fd.get("confirm") ?? "").trim().toUpperCase() !== "DELETE") redirect("/me?error=confirm");
  const admin = createAdminClient();
  await admin.from("intro_requests").update({ status: "cancelled" }).eq("candidate_id", id).eq("status", "pending");
  await admin.from("candidates").delete().eq("id", id);
  await admin.auth.admin.deleteUser(viewer.userId).catch(() => {});
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/?deleted=1");
}

export async function updateProfile(_prev: FormState, formData: FormData): Promise<FormState> {
  const { id, supabase, viewer } = await myCandidate();
  const parsed = parseCandidateForm(formData);
  if (!parsed.ok) return { error: parsed.error };
  const { email: _email, consent: _consent, ...rest } = parsed.value;
  void _email; void _consent;
  const { error } = await supabase.from("candidates").update(rest).eq("id", id);
  if (error) {
    console.error(error);
    return { error: "Couldn't save your changes. Try again." };
  }
  void viewer;
  revalidatePath("/me");
  revalidatePath("/directory");
  redirect("/me?saved=1");
}
