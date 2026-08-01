"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TextInput, Label, FieldWrap } from "@/components/ui/Field";
import { Button } from "@/components/ui/Misc";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("demo@ictjournal.ir");
  const [password, setPassword] = useState("demo1234");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "خطا در ورود");
        setLoading(false);
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("خطا در برقراری ارتباط با سرور");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-3xl">📓</div>
          <h1 className="text-2xl font-bold text-slate-100">ژورنال معاملاتی ICT</h1>
          <p className="mt-1 text-sm text-slate-500">تحلیل هوشمند رفتار معاملاتی شما، محلی و آفلاین</p>
        </div>

        <form onSubmit={onSubmit} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-7 shadow-2xl">
          <h2 className="mb-5 text-lg font-semibold text-slate-100">ورود به حساب کاربری</h2>

          {error ? <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">{error}</div> : null}

          <FieldWrap className="mb-4">
            <Label>ایمیل</Label>
            <TextInput className="ltr-field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          </FieldWrap>

          <FieldWrap className="mb-6">
            <Label>رمز عبور</Label>
            <TextInput className="ltr-field" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
          </FieldWrap>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "در حال ورود..." : "ورود"}
          </Button>

          <p className="mt-4 rounded-lg bg-[#0f1522] p-3 text-center text-xs leading-6 text-slate-500">
            حساب نمایشی از پیش پر شده: <span className="ltr-field inline-block text-slate-300">demo@ictjournal.ir / demo1234</span>
          </p>

          <p className="mt-5 text-center text-sm text-slate-500">
            حساب کاربری ندارید؟{" "}
            <Link href="/register" className="font-medium text-emerald-400 hover:text-emerald-300">
              ثبت‌نام کنید
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
