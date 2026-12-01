import { label as lbl } from "@/lib/options";

export function StatusPill({ status }: { status: string }) {
  const cls =
    status === "approved" || status === "accepted"
      ? "pill pill-dark"
      : status === "pending"
        ? "pill pill-red"
        : status === "waitlist" || status === "expired"
          ? "pill pill-dash"
          : "pill pill-grey";
  return <span className={cls}>{lbl(status)}</span>;
}

export function AvailabilityPill({ value, large }: { value: string; large?: boolean }) {
  const cls = `pill${large ? " pill-lg" : ""}${value === "actively_looking" ? " pill-red" : ""}`;
  return <span className={cls}>{lbl(value)}</span>;
}

export function Pill({ children, large }: { children: React.ReactNode; large?: boolean }) {
  return <span className={`pill${large ? " pill-lg" : ""}`}>{children}</span>;
}
