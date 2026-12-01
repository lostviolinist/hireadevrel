export type Option = { value: string; label: string };

export const ROLES: Option[] = [
  { value: "developer_advocate", label: "Developer advocate" },
  { value: "devrel_engineer", label: "DevRel engineer" },
  { value: "dx_engineer", label: "DX engineer" },
  { value: "community", label: "Community" },
  { value: "docs_education", label: "Docs and education" },
  { value: "devrel_lead", label: "DevRel lead or head" },
];

export const SENIORITY: Option[] = [
  { value: "early", label: "Early" },
  { value: "mid", label: "Mid" },
  { value: "senior", label: "Senior" },
  { value: "staff", label: "Staff or principal" },
  { value: "lead", label: "Lead or head" },
];

export const LOCATIONS: Option[] = [
  { value: "sf_in_person", label: "SF in-person" },
  { value: "nyc_in_person", label: "NYC in-person" },
  { value: "other_city", label: "Other city in-person" },
  { value: "hybrid", label: "Hybrid" },
  { value: "remote_only", label: "Remote only" },
];

export const COMPANY_LOCATIONS: Option[] = [
  { value: "sf_in_person", label: "SF in-person" },
  { value: "nyc_in_person", label: "NYC in-person" },
  { value: "other_city", label: "Other city in-person" },
  { value: "hybrid", label: "Hybrid" },
  { value: "remote_only", label: "Remote" },
];

export const FOCUS: Option[] = [
  { value: "ai_llms", label: "AI and LLMs" },
  { value: "infra", label: "Infra" },
  { value: "databases", label: "Databases" },
  { value: "frontend", label: "Frontend" },
  { value: "security", label: "Security" },
  { value: "mobile", label: "Mobile" },
  { value: "other", label: "Other" },
];

export const AVAILABILITY: Option[] = [
  { value: "actively_looking", label: "Actively looking" },
  { value: "open_to_offers", label: "Open to offers" },
  { value: "not_right_now", label: "Not right now" },
];

export const WORK_AUTH: Option[] = [
  { value: "us_authorized", label: "Authorized to work in the US" },
  { value: "needs_sponsorship", label: "Needs sponsorship" },
];

export const STATUSES: Option[] = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "waitlist", label: "Waitlist" },
  { value: "declined", label: "Declined" },
];

export const INTRO_STATUSES: Option[] = [
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "declined", label: "Declined" },
  { value: "expired", label: "Expired" },
  { value: "cancelled", label: "Cancelled" },
];

const all = [...ROLES, ...SENIORITY, ...LOCATIONS, ...FOCUS, ...AVAILABILITY, ...WORK_AUTH, ...STATUSES, ...INTRO_STATUSES];

export function label(value: string | null | undefined, list: Option[] = all): string {
  if (!value) return "";
  return list.find((o) => o.value === value)?.label ?? value;
}

export function labels(values: string[] | null | undefined, list: Option[] = all): string[] {
  return (values ?? []).map((v) => label(v, list));
}

export function pickValues(formData: FormData, key: string, list: Option[]): string[] {
  const allowed = new Set(list.map((o) => o.value));
  return formData.getAll(key).map(String).filter((v) => allowed.has(v));
}

export function pickValue(formData: FormData, key: string, list: Option[]): string | null {
  const v = String(formData.get(key) ?? "");
  return list.some((o) => o.value === v) ? v : null;
}
