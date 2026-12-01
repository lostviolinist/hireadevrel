import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { one } from "@/lib/format";

export type Viewer = {
  userId: string;
  email: string;
  isCurator: boolean;
  candidate: { id: string; name: string; status: string } | null;
  companyUser: { id: string; name: string; company_id: string; company_name: string; company_status: string } | null;
};

/** The signed-in person and every role they hold. Null when signed out. */
export async function getViewer(): Promise<Viewer | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user || !user.email) return null;

  const [cur, cand, cu] = await Promise.all([
    supabase.rpc("is_curator"),
    supabase.from("candidates").select("id, name, status").limit(1).maybeSingle(),
    supabase
      .from("company_users")
      .select("id, name, company_id, companies(name, status)")
      .limit(1)
      .maybeSingle(),
  ]);

  const company = one<{ name: string; status: string }>(cu.data?.companies);
  return {
    userId: user.id,
    email: user.email,
    isCurator: cur.data === true,
    candidate: cand.data ?? null,
    companyUser: cu.data
      ? {
          id: cu.data.id,
          name: cu.data.name,
          company_id: cu.data.company_id,
          company_name: company?.name ?? "",
          company_status: company?.status ?? "pending",
        }
      : null,
  };
}

export async function requireViewer(next: string): Promise<Viewer> {
  const v = await getViewer();
  if (!v) redirect(`/login?next=${encodeURIComponent(next)}`);
  return v;
}

export async function requireCurator(next = "/curator"): Promise<Viewer> {
  const v = await requireViewer(next);
  if (!v.isCurator) redirect("/");
  return v;
}

/** Where a signed-in person lands. */
export function homeFor(v: Viewer): string {
  if (v.isCurator) return "/curator";
  if (v.companyUser) return v.companyUser.company_status === "approved" ? "/directory" : "/company";
  if (v.candidate) return "/me";
  return "/";
}
