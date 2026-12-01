import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Header } from "@/components/Header";
import { ApplicationForm } from "@/components/ApplicationForm";
import { requireViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { updateProfile } from "../actions";

export const metadata: Metadata = { title: "Edit profile" };

export default async function EditPage() {
  const viewer = await requireViewer("/me/edit");
  if (!viewer.candidate) redirect("/me");
  const supabase = await createClient();
  const { data: c } = await supabase.from("candidates").select("*").eq("id", viewer.candidate.id).single();
  if (!c) redirect("/me");
  return (
    <div className="stack bg-warm" style={{ minHeight: "100vh" }}>
      <Header viewer={viewer} current="/me/edit" />
      <main style={{ padding: "48px 0 96px" }}>
        <div className="wrap stack" style={{ gap: 32 }}>
          <div className="stack" style={{ gap: 12 }}>
            <Link href="/me" style={{ fontSize: 14, fontWeight: 500, textDecoration: "none" }}>← Back to your profile</Link>
            <span className="mono eyebrow">Edit profile</span>
            <h1 className="h1" style={{ fontSize: 40, lineHeight: 1.05 }}>Keep it current</h1>
            <p className="muted" style={{ fontSize: 15 }}>Changes show in the directory right away. Your approval status doesn&apos;t change.</p>
          </div>
          <div style={{ maxWidth: 860 }}>
            <ApplicationForm action={updateProfile} mode="edit" defaults={c} />
          </div>
        </div>
      </main>
    </div>
  );
}
