"use client";

import type { ReactNode, SelectHTMLAttributes, InputHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Label({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between">
      <span className="text-sm font-medium text-slate-300">{children}</span>
      {hint ? <span className="text-xs text-slate-500">{hint}</span> : null}
    </div>
  );
}

export function FieldWrap({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`flex flex-col ${className}`}>{children}</div>;
}

const baseControl =
  "w-full rounded-xl border border-[var(--border-subtle)] bg-[#0f1522] px-3.5 py-2.5 text-sm text-slate-100 outline-none transition focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/20 disabled:opacity-50";

export function Select({ className = "", children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={`${baseControl} cursor-pointer ${className}`} {...props}>
      {children}
    </select>
  );
}

export function TextInput({ className = "", ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={`${baseControl} ${className}`} {...props} />;
}

export function TextArea({ className = "", ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={`${baseControl} min-h-[96px] resize-y leading-6 ${className}`} {...props} />;
}

export function CheckboxChip({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`rounded-full border px-3 py-1.5 text-xs transition ${
        checked
          ? "border-rose-500/60 bg-rose-500/15 text-rose-300"
          : "border-[var(--border-subtle)] bg-[#0f1522] text-slate-400 hover:border-slate-500 hover:text-slate-200"
      }`}
    >
      {label}
    </button>
  );
}

export function RadioPills<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; tone?: "buy" | "sell" | "neutral" }[];
}) {
  return (
    <div className="flex gap-2">
      {options.map((opt) => {
        const active = value === opt.value;
        const toneActive =
          opt.tone === "buy"
            ? "border-emerald-500 bg-emerald-500/15 text-emerald-300"
            : opt.tone === "sell"
              ? "border-rose-500 bg-rose-500/15 text-rose-300"
              : "border-emerald-500 bg-emerald-500/15 text-emerald-300";
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`flex-1 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
              active ? toneActive : "border-[var(--border-subtle)] bg-[#0f1522] text-slate-400 hover:text-slate-200"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
