"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button, Badge, EmptyState, Skeleton } from "@/components/ui/Misc";
import { Label, FieldWrap, Select, TextInput, TextArea } from "@/components/ui/Field";
import { SETUP_CATEGORIES } from "@/lib/constants";

type Setup = { id: number; name: string; category: string; description: string | null; isDefault: boolean };

export default function PlaybookPage() {
  const [setups, setSetups] = useState<Setup[] | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Setup | null>(null);
  const [form, setForm] = useState({ name: "", category: SETUP_CATEGORIES[0] as string, description: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    const res = await fetch("/api/setups");
    const data = await res.json();
    setSetups(data.setups || []);
  }

  useEffect(() => {
    load();
  }, []);

  function openCreate() {
    setEditing(null);
    setForm({ name: "", category: SETUP_CATEGORIES[0], description: "" });
    setShowForm(true);
  }

  function openEdit(s: Setup) {
    setEditing(s);
    setForm({ name: s.name, category: s.category, description: s.description || "" });
    setShowForm(true);
  }

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const res = await fetch(editing ? `/api/setups/${editing.id}` : "/api/setups", {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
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
    if (!confirm("آیا از حذف این ستاپ مطمئن هستید؟ معاملات متصل به آن حذف نخواهند شد.")) return;
    const res = await fetch(`/api/setups/${id}`, { method: "DELETE" });
    if (res.ok) load();
    else {
      const data = await res.json();
      alert(data.error || "خطا در حذف");
    }
  }

  const grouped = setups ? groupBy(setups, (s) => s.category) : {};

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-100">پلی‌بوک ستاپ‌های ICT</h1>
          <p className="mt-1 text-sm text-slate-500">مدل‌های ورود، ساختار و لیکویدیتی که برای شناسایی الگوهای معاملاتی خود از آن‌ها استفاده می‌کنید.</p>
        </div>
        <Button onClick={openCreate}>➕ افزودن ستاپ جدید</Button>
      </div>

      {showForm ? (
        <Card>
          <form onSubmit={onSave} className="grid gap-4">
            {error ? <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">{error}</div> : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <FieldWrap>
                <Label>نام ستاپ</Label>
                <TextInput value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="مثلا: Order Block" required />
              </FieldWrap>
              <FieldWrap>
                <Label>دسته‌بندی</Label>
                <Select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                  {SETUP_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </FieldWrap>
            </div>
            <FieldWrap>
              <Label hint="اختیاری">توضیحات ستاپ</Label>
              <TextArea value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
            </FieldWrap>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
                انصراف
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "در حال ذخیره..." : "ذخیره ستاپ"}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {!setups ? (
        <Skeleton className="h-72" />
      ) : setups.length === 0 ? (
        <EmptyState title="هنوز ستاپی ثبت نشده" description="اولین ستاپ معاملاتی خود را اضافه کنید." action={<Button onClick={openCreate}>افزودن ستاپ</Button>} />
      ) : (
        <div className="flex flex-col gap-5">
          {Object.entries(grouped).map(([category, list]) => (
            <Card key={category}>
              <h2 className="mb-3 text-sm font-semibold text-emerald-400">{category}</h2>
              <div className="grid gap-3 md:grid-cols-2">
                {list.map((s) => (
                  <div key={s.id} className="flex flex-col gap-2 rounded-xl border border-[var(--border-subtle)] bg-[#0f1522] p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-medium text-slate-200">{s.name}</h3>
                      {s.isDefault ? <Badge>پیش‌فرض ICT</Badge> : null}
                    </div>
                    {s.description ? <p className="text-xs leading-6 text-slate-500">{s.description}</p> : null}
                    <div className="mt-1 flex gap-2">
                      <Button variant="secondary" className="!px-2.5 !py-1.5 text-xs" onClick={() => openEdit(s)}>
                        ویرایش
                      </Button>
                      <Button variant="danger" className="!px-2.5 !py-1.5 text-xs" onClick={() => onDelete(s.id)}>
                        حذف
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function groupBy<T>(list: T[], fn: (t: T) => string): Record<string, T[]> {
  const map: Record<string, T[]> = {};
  for (const item of list) {
    const key = fn(item);
    if (!map[key]) map[key] = [];
    map[key].push(item);
  }
  return map;
}
