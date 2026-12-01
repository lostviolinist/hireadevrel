"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";
import { answerIntro } from "@/lib/intros";

/** Answering from the email link. The token in the link is the proof the candidate owns the inbox. */
export async function answerByToken(fd: FormData) {
  const token = String(fd.get("token") ?? "");
  const answer = fd.get("answer") === "accept" ? "accepted" : "declined";
  if (!/^[a-f0-9]{48}$/.test(token)) redirect("/");
  const admin = createAdminClient();
  const { data: intro } = await admin.from("intro_requests").select("id").eq("token", token).maybeSingle();
  if (!intro) redirect(`/intros/${token}?r=missing`);
  const res = await answerIntro(intro.id, answer);
  redirect(`/intros/${token}?r=${res.ok ? answer : "stale"}`);
}
