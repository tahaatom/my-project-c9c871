"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button, Badge, EmptyState, Skeleton } from "@/components/ui/Misc";
import { Label, FieldWrap, Select, TextInput } from "@/components/ui/Field";
import { ACCOUNT_TYPES, CURRENCIES } from "@/lib/constants";
import { formatNumberFa } from "@/lib/jalali";

type Account = {
  id: number;
  name: string;
  broker: string | null;
  accountType: string;
  currency: string;
  initialBalance: string;
  isActive: boolean;
};

const emptyForm = { name: "", broker: "", accountType: ACCOUNT_TYPES[0].value as string, currency: CURRENCIES[0] as string, initialBalance: "10000" };

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Account | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/accounts");
    const data = await res.json();
    setAccounts(data.accounts || []);
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  }

  function openEdit(a: Account) {
    setEditing(a);
    setForm({ name: a.name, broker: a.broker || "", accountType: a.accountType, currency: a.currency, initialBalance: a.initialBalance });
    setShowForm(true);
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const payload = { ...form, initialBalance: parseFloat(form.initialBalance) || 0, isActive: true };
    const res = await fetch(editing ? `/api/accounts/${editing.id}` : "/api/accounts", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "خطا در ذخیره‌سازی");
      setSaving(false);
      return;
    }
    setShowForm(false);
    setSaving(false);
    load();
  }

  async function onDelete(id: number) {
    if (!confirm("آیا از حذف این حساب مطمئن هستید؟")) return;
    const res = await fetch(`/api/accounts/${id}`, { method: "DELETE" });
    if (res.ok) load();
    else {
      const data = await res.json();
      alert(data.error || "خطا در حذف");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-100">حساب‌های معاملاتی</h1>
          <p className="mt-1 text-sm text-slate-500">مدیریت حساب‌های ریل، دمو و پراپ‌فرم برای دسته‌بندی معاملات.</p>
        </div>
        <Button onClick={openCreate}>➕ افزودن حساب</Button>
      </div>

      {showForm ? (
        <Card>
          <form onSubmit={onSave} className="grid gap-4">
            {error ? <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">{error}</div> : null}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <FieldWrap>
                <Label>نام حساب</Label>
                <TextInput value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
              </FieldWrap>
              <FieldWrap>
                <Label hint="اختیاری">بروکر</Label>
                <TextInput className="ltr-field" value={form.broker} onChange={(e) => setForm((f) => ({ ...f, broker: e.target.value }))} />
              </FieldWrap>
              <FieldWrap>
                <Label>نوع حساب</Label>
                <Select value={form.accountType} onChange={(e) => setForm((f) => ({ ...f, accountType: e.target.value }))}>
                  {ACCOUNT_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </Select>
              </FieldWrap>
              <FieldWrap>
                <Label>ارز</Label>
                <Select value={form.currency} onChange={(e) => setForm((f) => ({ ...f, currency: e.target.value }))} className="ltr-field">
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </FieldWrap>
              <FieldWrap>
                <Label>موجودی اولیه</Label>
                <TextInput className="ltr-field" inputMode="decimal" value={form.initialBalance} onChange={(e) => setForm((f) => ({ ...f, initialBalance: e.target.value }))} />
              </FieldWrap>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
                انصراف
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "در حال ذخیره..." : "ذخیره حساب"}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {!accounts ? (
        <Skeleton className="h-56" />
      ) : accounts.length === 0 ? (
        <EmptyState title="هنوز حسابی ثبت نشده" description="اولین حساب معاملاتی خود را اضافه کنید." action={<Button onClick={openCreate}>افزودن حساب</Button>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {accounts.map((a) => (
            <Card key={a.id} className="flex flex-col gap-2">
              <div className="flex items-start justify-between">
                <h3 className="font-semibold text-slate-100">{a.name}</h3>
                <Badge>{ACCOUNT_TYPES.find((t) => t.value === a.accountType)?.label || a.accountType}</Badge>
              </div>
              {a.broker ? <p className="ltr-field text-xs text-slate-500">{a.broker}</p> : null}
              <p className="text-lg font-bold tabular-nums text-emerald-400">
                {formatNumberFa(a.initialBalance)} <span className="text-xs text-slate-500">{a.currency}</span>
              </p>
              <div className="mt-1 flex gap-2">
                <Button variant="secondary" className="!px-2.5 !py-1.5 text-xs" onClick={() => openEdit(a)}>
                  ویرایش
                </Button>
                <Button variant="danger" className="!px-2.5 !py-1.5 text-xs" onClick={() => onDelete(a.id)}>
                  حذف
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
