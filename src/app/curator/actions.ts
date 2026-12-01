"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireCurator } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { emailCandidateDecision, emailCompanyDecision } from "@/lib/email";
import { FOCUS, ROLES, pickValues } from "@/lib/options";

const DECISIONS = new Set(["approved", "waitlist", "declined"]);

export async function decideCandidate(fd: FormData) {
  await requireCurator();
  const id = String(fd.get("id") ?? "");
  const status = String(fd.get("status") ?? "");
  if (!id || !DECISIONS.has(status)) return;
  const admin = createAdminClient();
  const { data: before } = await admin.from("candidates").select("status, name, email").eq("id", id).single();
  if (!before) return;
  const patch: Record<string, unknown> = { status };
  if (status === "approved" && before.status !== "approved") patch.approved_at = new Date().toISOString();
  await admin.from("candidates").update(patch).eq("id", id);
  if (before.status !== status) await emailCandidateDecision(before.email, before.name, status as "approved" | "waitlist" | "declined");
  revalidatePath("/curator");
  redirect(`/curator?kind=candidates&id=${id}`);
}

export async function saveCandidateNotes(fd: FormData) {
  await requireCurator();
  const id = String(fd.get("id") ?? "");
  if (!id) return;
  const tier = String(fd.get("tier") ?? "");
  const tags = [...pickValues(fd, "tag_role", ROLES).map((r) => `role:${r}`), ...pickValues(fd, "tag_focus", FOCUS).map((f) => `focus:${f}`)];
  const notes = String(fd.get("notes") ?? "").trim().slice(0, 4000) || null;
  const admin = createAdminClient();
  await admin.from("candidates").update({ tier: ["A", "B", "C"].includes(tier) ? tier : null, curator_tags: tags, curator_notes: notes }).eq("id", id);
  revalidatePath("/curator");
  redirect(`/curator?kind=candidates&id=${id}&saved=1`);
}

export async function decideCompany(fd: FormData) {
  await requireCurator();
  const id = String(fd.get("id") ?? "");
  const status = String(fd.get("status") ?? "");
  if (!id || !DECISIONS.has(status)) return;
  const admin = createAdminClient();
  const [{ data: before }, { data: users }] = await Promise.all([
    admin.from("companies").select("status, name").eq("id", id).single(),
    admin.from("company_users").select("name, email").eq("company_id", id),
  ]);
  if (!before) return;
  const patch: Record<string, unknown> = { status };
  if (status === "approved" && before.status !== "approved") patch.approved_at = new Date().toISOString();
  await admin.from("companies").update(patch).eq("id", id);
  if (before.status !== status) {
    for (const u of users ?? []) await emailCompanyDecision(u.email, u.name, before.name, status as "approved" | "waitlist" | "declined");
  }
  revalidatePath("/curator");
  redirect(`/curator?kind=companies&id=${id}`);
}

export async function saveCompanyNotes(fd: FormData) {
  await requireCurator();
  const id = String(fd.get("id") ?? "");
  if (!id) return;
  const cap = Math.max(0, Math.min(100, Number(fd.get("intro_cap")) || 10));
  const notes = String(fd.get("notes") ?? "").trim().slice(0, 4000) || null;
  const admin = createAdminClient();
  await admin.from("companies").update({ intro_cap: cap, curator_notes: notes }).eq("id", id);
  revalidatePath("/curator");
  redirect(`/curator?kind=companies&id=${id}&saved=1`);
}

export async function cancelIntro(fd: FormData) {
  await requireCurator();
  const id = String(fd.get("id") ?? "");
  if (!id) return;
  const admin = createAdminClient();
  await admin.from("intro_requests").update({ status: "cancelled", answered_at: new Date().toISOString() }).eq("id", id).eq("status", "pending");
  revalidatePath("/curator/intros");
}
