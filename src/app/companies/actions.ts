"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/server";
import { COMPANY_LOCATIONS, ROLES, SENIORITY, pickValue, pickValues } from "@/lib/options";
import { normalizeUrl, parseMoney } from "@/lib/format";
import type { FormState } from "@/components/ApplicationForm";

const str = (fd: FormData, k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);

export async function requestAccess(_prev: FormState, fd: FormData): Promise<FormState> {
  const contact_name = str(fd, "contact_name", 80);
  const contact_email = str(fd, "contact_email", 200).toLowerCase();
  const contact_title = str(fd, "contact_title", 120) || null;
  const company_name = str(fd, "company_name", 120);
  const website = normalizeUrl(fd.get("website"));
  const roles_hiring = pickValues(fd, "roles_hiring", ROLES);
  const locations = pickValues(fd, "locations", COMPANY_LOCATIONS);
  const seniority = pickValue(fd, "seniority", SENIORITY);
  const pay_min = parseMoney(fd.get("pay_min"));
  const pay_max = parseMoney(fd.get("pay_max"));
  const job_link = normalizeUrl(fd.get("job_link"));
  const about = str(fd, "about", 2000) || null;

  if (!contact_name || !contact_email || !company_name || !website || !job_link) return { error: "Please fill in every required field." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact_email)) return { error: "That email doesn't look right." };
  if (roles_hiring.length === 0) return { error: "Pick at least one role you're hiring for." };
  if (locations.length === 0) return { error: "Pick at least one location for the role." };
  if (pay_min == null || pay_max == null) return { error: "A pay range is required." };
  if (pay_min > pay_max) return { error: "The pay range is backwards." };
  if (fd.get("attest_hiring") !== "yes" || fd.get("attest_no_export") !== "yes") return { error: "Please confirm both statements." };
  for (const u of [website, job_link]) {
    try { new URL(u); } catch { return { error: `This link isn't valid: ${u}` }; }
  }

  const admin = createAdminClient();
  const { data: existingUser } = await admin.from("company_users").select("id").eq("email", contact_email).maybeSingle();
  if (existingUser) return { error: "There's already an access request with this email. Log in to see its status." };

  const { data: company, error: cErr } = await admin
    .from("companies")
    .insert({ name: company_name, website, roles_hiring, locations, seniority, pay_min, pay_max, job_link, about, status: "pending" })
    .select("id")
    .single();
  if (cErr || !company) {
    console.error(cErr);
    return { error: "Something went wrong saving your request. Try again." };
  }
  const { error: uErr } = await admin.from("company_users").insert({ company_id: company.id, email: contact_email, name: contact_name, title: contact_title });
  if (uErr) {
    console.error(uErr);
    await admin.from("companies").delete().eq("id", company.id);
    return { error: "Something went wrong saving your request. Try again." };
  }
  redirect("/companies/thanks");
}
