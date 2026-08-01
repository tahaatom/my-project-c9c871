"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "داشبورد", icon: "📊", exact: true },
  { href: "/dashboard/trades", label: "معاملات", icon: "📈" },
  { href: "/dashboard/trades/new", label: "ثبت معامله جدید", icon: "➕" },
  { href: "/dashboard/analytics", label: "تحلیل و آمار عمیق", icon: "🔬" },
  { href: "/dashboard/playbook", label: "پلی‌بوک ستاپ‌ها (ICT)", icon: "📘" },
  { href: "/dashboard/accounts", label: "حساب‌های معاملاتی", icon: "💼" },
  { href: "/dashboard/assistant", label: "دستیار هوش مصنوعی", icon: "🤖" },
  { href: "/dashboard/settings", label: "تنظیمات", icon: "⚙️" },
];

export function Sidebar({ userName }: { userName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function logout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 border-b border-[var(--border-subtle)] px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-xl">📓</div>
        <div>
          <div className="text-sm font-bold text-slate-100">ژورنال معاملاتی ICT</div>
          <div className="text-xs text-slate-500">تحلیل هوشمند و آفلاین</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = item.exact ? pathname === item.href : pathname.startsWith(item.href) && item.href !== "/dashboard";
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                    active ? "bg-emerald-500/15 font-semibold text-emerald-300" : "text-slate-400 hover:bg-[#1a2233] hover:text-slate-200"
                  }`}
                >
                  <span className="text-base">{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-[var(--border-subtle)] p-4">
        <div className="mb-3 flex items-center gap-2.5 rounded-xl bg-[#0f1522] px-3 py-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-bold text-emerald-300">
            {userName?.charAt(0) || "U"}
          </div>
          <div className="overflow-hidden">
            <div className="truncate text-sm font-medium text-slate-200">{userName}</div>
          </div>
        </div>
        <button
          onClick={logout}
          disabled={loggingOut}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300 transition hover:bg-rose-500/20"
        >
          {loggingOut ? "در حال خروج..." : "خروج از حساب"}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* mobile top bar toggle */}
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-100">📓 ژورنال معاملاتی</div>
        <button onClick={() => setOpen(true)} className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-sm text-slate-300">
          منو ☰
        </button>
      </div>

      {open ? (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="relative z-50 h-full w-72 bg-[var(--bg-panel)]">{content}</div>
        </div>
      ) : null}

      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-l border-[var(--border-subtle)] bg-[var(--bg-panel)] lg:block">
        {content}
      </aside>
    </>
  );
}
