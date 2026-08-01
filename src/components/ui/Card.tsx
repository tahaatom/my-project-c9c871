import type { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-5 shadow-[0_10px_30px_rgba(0,0,0,0.25)] ${className}`}>
      {children}
    </div>
  );
}

export function StatCard({
  label,
  value,
  sub,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "positive" | "negative" | "neutral" | "warning";
  icon?: ReactNode;
}) {
  const toneClass =
    tone === "positive" ? "text-emerald-400" : tone === "negative" ? "text-rose-400" : tone === "warning" ? "text-amber-400" : "text-slate-100";
  return (
    <Card className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        {icon ? <span className="text-slate-500">{icon}</span> : null}
      </div>
      <span className={`text-2xl font-bold tabular-nums ${toneClass}`}>{value}</span>
      {sub ? <span className="text-xs text-slate-500">{sub}</span> : null}
    </Card>
  );
}
