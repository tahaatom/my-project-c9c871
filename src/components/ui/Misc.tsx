import type { ReactNode } from "react";

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  className?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const styles: Record<string, string> = {
    primary: "bg-emerald-500 text-emerald-950 hover:bg-emerald-400 disabled:bg-emerald-800",
    secondary: "bg-[#1a2233] text-slate-200 border border-[var(--border-subtle)] hover:bg-[#212b40]",
    danger: "bg-rose-500/15 text-rose-300 border border-rose-500/40 hover:bg-rose-500/25",
    ghost: "text-slate-300 hover:bg-[#1a2233]",
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "positive" | "negative" | "neutral" | "warning" }) {
  const toneClass =
    tone === "positive"
      ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
      : tone === "negative"
        ? "bg-rose-500/15 text-rose-300 border-rose-500/30"
        : tone === "warning"
          ? "bg-amber-500/15 text-amber-300 border-amber-500/30"
          : "bg-slate-500/15 text-slate-300 border-slate-500/30";
  return <span className={`inline-flex items-center rounded-lg border px-2 py-0.5 text-xs font-medium ${toneClass}`}>{children}</span>;
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[#0f1522]/60 px-6 py-16 text-center">
      <div className="text-4xl">🗂️</div>
      <h3 className="text-base font-semibold text-slate-200">{title}</h3>
      {description ? <p className="max-w-sm text-sm text-slate-500">{description}</p> : null}
      {action}
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse-soft rounded-xl bg-[#1a2233] ${className}`} />;
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  );
}
