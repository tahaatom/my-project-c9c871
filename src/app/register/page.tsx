"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TextInput, Label, FieldWrap } from "@/components/ui/Field";
import { Button } from "@/components/ui/Misc";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "خطا در ثبت‌نام");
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
          <h1 className="text-2xl font-bold text-slate-100">ساخت حساب جدید</h1>
          <p className="mt-1 text-sm text-slate-500">ژورنال معاملاتی ICT خود را همین حالا بسازید</p>
        </div>

        <form onSubmit={onSubmit} className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-7 shadow-2xl">
          {error ? <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">{error}</div> : null}

          <FieldWrap className="mb-4">
            <Label>نام و نام خانوادگی</Label>
            <TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="مثلا: علی محمدی" required />
          </FieldWrap>

          <FieldWrap className="mb-4">
            <Label>ایمیل</Label>
            <TextInput className="ltr-field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          </FieldWrap>

          <FieldWrap className="mb-6">
            <Label>رمز عبور</Label>
            <TextInput className="ltr-field" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="حداقل ۶ کاراکتر" required />
          </FieldWrap>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "در حال ساخت حساب..." : "ثبت‌نام"}
          </Button>

          <p className="mt-5 text-center text-sm text-slate-500">
            قبلا حساب ساخته‌اید؟{" "}
            <Link href="/login" className="font-medium text-emerald-400 hover:text-emerald-300">
              وارد شوید
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
