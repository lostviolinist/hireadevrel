import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { one } from "@/lib/format";

/** Magic link lands here. Exchanges the code, links the user's rows, and sends them home. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const nextRaw = url.searchParams.get("next") ?? "/";
  const next = nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/";

  if (!code) return NextResponse.redirect(new URL("/login", url.origin));

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user?.email) {
    console.error("[auth/callback] exchange failed:", error?.message ?? "no user email");
    return NextResponse.redirect(new URL("/login?error=link", url.origin));
  }

  const email = data.user.email.toLowerCase();
  const admin = createAdminClient();
  await Promise.all([
    admin.from("candidates").update({ user_id: data.user.id }).eq("email", email).is("user_id", null),
    admin.from("company_users").update({ user_id: data.user.id }).eq("email", email).is("user_id", null),
  ]);

  let dest = next;
  if (next === "/") {
    const [{ data: cur }, { data: cand }, { data: cu }] = await Promise.all([
      admin.from("curators").select("email").eq("email", email).maybeSingle(),
      admin.from("candidates").select("id").eq("email", email).maybeSingle(),
      admin.from("company_users").select("company_id, companies(status)").eq("email", email).maybeSingle(),
    ]);
    const co = one<{ status: string }>(cu?.companies);
    dest = cur ? "/curator" : cu ? (co?.status === "approved" ? "/directory" : "/company") : cand ? "/me" : "/";
  }
  return NextResponse.redirect(new URL(dest, url.origin));
}
