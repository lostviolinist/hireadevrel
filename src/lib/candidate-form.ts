import { AVAILABILITY, FOCUS, LOCATIONS, ROLES, SENIORITY, WORK_AUTH, pickValue, pickValues } from "@/lib/options";
import { normalizeUrl, parseMoney } from "@/lib/format";

export type CandidateInput = {
  name: string;
  email: string;
  headline: string;
  current_company: string;
  current_title: string;
  roles: string[];
  seniority: string;
  availability: string;
  focus_areas: string[];
  location_intent: string[];
  open_to_relocating: boolean;
  current_city: string;
  work_authorization: string;
  proof_of_work: { url: string; label: string }[];
  socials: Record<string, string>;
  pay_min: number | null;
  pay_max: number | null;
  earliest_start: string | null;
  note_to_curator: string | null;
  consent: boolean;
};

const str = (fd: FormData, k: string, max = 200) => String(fd.get(k) ?? "").trim().slice(0, max);

/** Parses and validates the application form. Returns the row to store or an error. */
export function parseCandidateForm(fd: FormData): { ok: true; value: CandidateInput } | { ok: false; error: string } {
  const name = str(fd, "name", 80);
  const email = str(fd, "email", 200).toLowerCase();
  const headline = str(fd, "headline", 120);
  const current_company = str(fd, "current_company", 120);
  const current_title = str(fd, "current_title", 120);
  const roles = pickValues(fd, "roles", ROLES);
  const seniority = pickValue(fd, "seniority", SENIORITY);
  const availability = pickValue(fd, "availability", AVAILABILITY);
  const focus_areas = pickValues(fd, "focus_areas", FOCUS);
  const location_intent = pickValues(fd, "location_intent", LOCATIONS);
  const open_to_relocating = fd.get("open_to_relocating") === "yes";
  const current_city = str(fd, "current_city", 80);
  const work_authorization = pickValue(fd, "work_authorization", WORK_AUTH);
  const urls = fd.getAll("pow_url").map((u) => normalizeUrl(u));
  const powLabels = fd.getAll("pow_label").map((l) => String(l ?? "").trim().slice(0, 80));
  const proof_of_work = urls
    .map((url, i) => ({ url, label: powLabels[i] ?? "" }))
    .filter((p) => p.url);
  const socials: Record<string, string> = {};
  for (const k of ["x", "linkedin", "github", "youtube"]) {
    const v = str(fd, k, 120);
    if (v) socials[k] = v;
  }
  const pay_min = parseMoney(fd.get("pay_min"));
  const pay_max = parseMoney(fd.get("pay_max"));
  const earliest_start = str(fd, "earliest_start", 80) || null;
  const note_to_curator = str(fd, "note_to_curator", 2000) || null;
  const consent = fd.get("consent") === "yes";

  if (!name || !email || !headline || !current_company || !current_title || !current_city) return { ok: false, error: "Please fill in every required field." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "That email doesn't look right." };
  if (roles.length === 0) return { ok: false, error: "Pick at least one role you want." };
  if (!seniority || !availability || !work_authorization) return { ok: false, error: "Please fill in every required field." };
  if (focus_areas.length === 0) return { ok: false, error: "Pick at least one focus area." };
  if (location_intent.length === 0) return { ok: false, error: "Pick at least one location you'd work in." };
  if (proof_of_work.length < 3) return { ok: false, error: "Add at least three proof-of-work links." };
  for (const p of proof_of_work) {
    try { new URL(p.url); } catch { return { ok: false, error: `This link isn't valid: ${p.url}` }; }
  }
  if (pay_min != null && pay_max != null && pay_min > pay_max) return { ok: false, error: "The salary range is backwards." };

  return {
    ok: true,
    value: { name, email, headline, current_company, current_title, roles, seniority, availability, focus_areas, location_intent, open_to_relocating, current_city, work_authorization, proof_of_work, socials, pay_min, pay_max, earliest_start, note_to_curator, consent },
  };
}
