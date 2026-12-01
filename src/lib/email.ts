import "server-only";
import { Resend } from "resend";
import { siteUrl } from "@/lib/format";

const from = process.env.EMAIL_FROM ?? "Hire a DevRel <hello@hireadevrel.com>";

function esc(s: string) {
  return s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
}

function wrap(title: string, paragraphs: string[], cta?: { label: string; href: string }, cta2?: { label: string; href: string }) {
  const text = [title, "", ...paragraphs, "", cta ? `${cta.label}: ${cta.href}` : "", cta2 ? `${cta2.label}: ${cta2.href}` : ""]
    .filter((l, i, a) => !(l === "" && a[i - 1] === ""))
    .join("\n");
  const html = `<!doctype html><html><body style="margin:0;background:#faf7f6;font-family:Inter,Helvetica,Arial,sans-serif;color:#141414">
  <div style="max-width:560px;margin:0 auto;padding:32px 24px">
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:24px"><span style="display:inline-block;width:20px;height:20px;border-radius:4px;background:#d6232a;vertical-align:middle"></span> <strong style="font-size:16px;vertical-align:middle">hire a devrel</strong></div>
    <div style="background:#ffffff;border:1px solid #e6e3e1;border-radius:12px;padding:28px">
      <h1 style="margin:0 0 16px;font-size:22px;line-height:1.2">${esc(title)}</h1>
      ${paragraphs.map((p) => `<p style="margin:0 0 14px;font-size:15px;line-height:1.55">${esc(p)}</p>`).join("")}
      ${cta ? `<p style="margin:20px 0 0"><a href="${cta.href}" style="display:inline-block;background:#d6232a;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:8px">${esc(cta.label)}</a>${cta2 ? ` &nbsp; <a href="${cta2.href}" style="display:inline-block;background:#ffffff;color:#141414;border:2px solid #141414;text-decoration:none;font-weight:600;padding:10px 20px;border-radius:8px">${esc(cta2.label)}</a>` : ""}</p>` : ""}
    </div>
    <p style="font-size:12px;color:#5c5a58;margin:20px 0 0">hireadevrel.com · No contact details are shared until both sides say yes.</p>
  </div></body></html>`;
  return { text, html };
}

async function send(opts: { to: string | string[]; subject: string; text: string; html: string; replyTo?: string[] }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn("[email] RESEND_API_KEY not set; would send:", opts.subject, "→", opts.to);
    return;
  }
  const resend = new Resend(key);
  const { error } = await resend.emails.send({ from, ...opts });
  if (error) console.error("[email] send failed:", error);
}

export async function emailCandidateDecision(to: string, name: string, status: "approved" | "waitlist" | "declined") {
  const first = name.split(" ")[0];
  if (status === "approved") {
    const m = wrap(`You're in, ${first}`, [
      "Your Hire a DevRel profile is approved. Approved hiring companies can now see it in the directory.",
      "Every intro needs your yes. When a company requests one, you get an email with their role and note, and you accept or decline from there.",
      "You can pause your profile, switch on anonymous mode, or delete it any time.",
    ], { label: "Open your profile", href: siteUrl("/me") });
    return send({ to, subject: "You're in: Hire a DevRel", ...m });
  }
  if (status === "waitlist") {
    const m = wrap(`Waitlisted for now, ${first}`, [
      "Thanks for applying to Hire a DevRel. We're adding profiles in batches and yours is on the waitlist.",
      "You don't need to do anything. We'll email you when it goes live.",
    ]);
    return send({ to, subject: "Hire a DevRel: waitlisted for now", ...m });
  }
  const m = wrap(`Not this time, ${first}`, [
    "Thanks for applying to Hire a DevRel. We're not adding your profile right now.",
    "The bar is public DevRel-type work: talks, content, docs, demos or a community you ran. If that changes, apply again any time.",
  ]);
  return send({ to, subject: "Hire a DevRel: your application", ...m });
}

export async function emailCompanyDecision(to: string, name: string, company: string, status: "approved" | "waitlist" | "declined") {
  const first = name.split(" ")[0];
  if (status === "approved") {
    const m = wrap(`${company} is approved`, [
      `Hi ${first}. ${company} now has access to the Hire a DevRel directory.`,
      "Browse vetted DevRel people, filter by where they'll work, and request intros. Candidates accept or decline. On accept, one email introduces you both.",
      "Each company has a cap on open intro requests, and unanswered requests expire after a week.",
    ], { label: "Open the directory", href: siteUrl("/directory") });
    return send({ to, subject: `${company} is approved: Hire a DevRel`, ...m });
  }
  if (status === "waitlist") {
    const m = wrap("Waitlisted for now", [
      `Hi ${first}. Thanks for requesting access for ${company}. We're onboarding companies in batches and you're on the list.`,
      "We'll email you when access opens.",
    ]);
    return send({ to, subject: "Hire a DevRel: access waitlisted", ...m });
  }
  const m = wrap("Not this time", [
    `Hi ${first}. Thanks for requesting access for ${company}. We're not able to open the directory to you right now.`,
    "At launch we only admit hiring companies with a real open DevRel role, with its location and pay range stated. Agencies and recruiters aren't admitted yet.",
  ]);
  return send({ to, subject: "Hire a DevRel: your access request", ...m });
}

export async function emailIntroRequest(opts: {
  to: string; candidateName: string; company: string; role: string; note: string; token: string; expiresInDays: number;
}) {
  const first = opts.candidateName.split(" ")[0];
  const m = wrap(`${opts.company} wants an intro`, [
    `Hi ${first}. ${opts.company} saw your profile on Hire a DevRel and requested an intro for: ${opts.role}.`,
    `Their note: “${opts.note}”`,
    `Accept and one email introduces you both. Decline and they're told no, with no reason given. This request expires in ${opts.expiresInDays} days.`,
  ], { label: "Accept intro", href: siteUrl(`/intros/${opts.token}?a=accept`) }, { label: "Decline", href: siteUrl(`/intros/${opts.token}?a=decline`) });
  return send({ to: opts.to, subject: `${opts.company} wants an intro: ${opts.role}`, ...m });
}

export async function emailIntroAccepted(opts: {
  candidateEmail: string; candidateName: string; companyUserEmail: string; companyUserName: string; company: string; role: string; note: string;
}) {
  const m = wrap(`Intro: ${opts.candidateName} and ${opts.companyUserName} (${opts.company})`, [
    `${opts.candidateName} accepted ${opts.company}'s intro request for ${opts.role}.`,
    `${opts.companyUserName} wrote: “${opts.note}”`,
    "You're both on this email. Reply all to get going. Hire a DevRel steps out here.",
  ]);
  return send({
    to: [opts.candidateEmail, opts.companyUserEmail],
    replyTo: [opts.candidateEmail, opts.companyUserEmail],
    subject: `Intro: ${opts.candidateName} <> ${opts.company} (${opts.role})`,
    ...m,
  });
}

export async function emailIntroDeclined(opts: { to: string; companyUserName: string; displayName: string; role: string }) {
  const first = opts.companyUserName.split(" ")[0];
  const m = wrap("Intro declined", [
    `Hi ${first}. ${opts.displayName} declined the intro for ${opts.role}. No reason is shared.`,
    "The request no longer counts against your open-request cap.",
  ], { label: "Back to the directory", href: siteUrl("/directory") });
  return send({ to: opts.to, subject: `Intro declined: ${opts.role}`, ...m });
}
