"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";
import { parseCandidateForm } from "@/lib/candidate-form";
import type { FormState } from "@/components/ApplicationForm";

export async function submitApplication(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = parseCandidateForm(formData);
  if (!parsed.ok) return { error: parsed.error };
  const v = parsed.value;
  if (!v.consent) return { error: "You need to consent to being shown to approved companies." };

  const admin = createAdminClient();
  const { data: existing } = await admin.from("candidates").select("id").eq("email", v.email).maybeSingle();
  if (existing) return { error: "There's already an application with this email. Log in to edit it." };

  const { error } = await admin.from("candidates").insert({ ...v, status: "pending" });
  if (error) {
    console.error(error);
    return { error: "Something went wrong saving your application. Try again." };
  }
  redirect("/apply/thanks");
}
