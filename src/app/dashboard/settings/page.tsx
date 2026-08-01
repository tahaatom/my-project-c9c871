"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Button, Badge } from "@/components/ui/Misc";
import { Label, FieldWrap, Select, TextInput } from "@/components/ui/Field";
import { AI_PROVIDERS, RECOMMENDED_LOCAL_MODELS } from "@/lib/constants";

type AiSettings = {
  provider: string;
  baseUrl: string;
  model: string;
  apiKey: string | null;
  temperature: string;
};

const DEFAULTS_BY_PROVIDER: Record<string, { baseUrl: string; model: string }> = {
  local_lmstudio: { baseUrl: "http://localhost:1234/v1", model: "qwen2.5-3b-instruct" },
  local_ollama: { baseUrl: "http://localhost:11434", model: "qwen2.5:3b-instruct" },
  cloud_groq: { baseUrl: "https://api.groq.com/openai/v1", model: "llama-3.1-8b-instant" },
  cloud_openrouter: { baseUrl: "https://openrouter.ai/api/v1", model: "meta-llama/llama-3.2-3b-instruct:free" },
  custom: { baseUrl: "http://localhost:8080/v1", model: "" },
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<AiSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [savedMsg, setSavedMsg] = useState(false);
  const [me, setMe] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    fetch("/api/ai/settings")
      .then((r) => r.json())
      .then((d) => setSettings(d.settings));
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setMe(d.user));
  }, []);

  function set<K extends keyof AiSettings>(key: K, value: AiSettings[K]) {
    setSettings((s) => (s ? { ...s, [key]: value } : s));
  }

  function onProviderChange(provider: string) {
    const defaults = DEFAULTS_BY_PROVIDER[provider];
    setSettings((s) => (s ? { ...s, provider, baseUrl: defaults?.baseUrl ?? s.baseUrl, model: defaults?.model ?? s.model } : s));
  }

  async function onSave() {
    if (!settings) return;
    setSaving(true);
    setSavedMsg(false);
    await fetch("/api/ai/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...settings, temperature: parseFloat(settings.temperature) }),
    });
    setSaving(false);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 3000);
  }

  async function onTest() {
    if (!settings) return;
    setTesting(true);
    setTestResult(null);
    const res = await fetch("/api/ai/test-connection", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...settings, temperature: parseFloat(settings.temperature) }),
    });
    const data = await res.json();
    setTestResult({ ok: !!data.ok, message: data.ok ? data.message : data.error || "خطا در اتصال" });
    setTesting(false);
  }

  const provider = AI_PROVIDERS.find((p) => p.value === settings?.provider);
  const isLocal = provider?.kind === "local";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-xl font-bold text-slate-100">تنظیمات</h1>
        <p className="mt-1 text-sm text-slate-500">مدیریت دستیار هوش مصنوعی و اطلاعات حساب کاربری</p>
      </div>

      {me ? (
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-300">اطلاعات حساب کاربری</h2>
          <div className="flex flex-wrap gap-6 text-sm">
            <div>
              <span className="text-slate-500">نام: </span>
              <span className="text-slate-200">{me.name}</span>
            </div>
            <div>
              <span className="text-slate-500">ایمیل: </span>
              <span className="ltr-field inline-block text-slate-200">{me.email}</span>
            </div>
          </div>
        </Card>
      ) : null}

      {!settings ? (
        <Card>در حال بارگذاری...</Card>
      ) : (
        <Card>
          <h2 className="mb-1 text-sm font-semibold text-slate-300">اتصال دستیار هوش مصنوعی</h2>
          <p className="mb-4 text-xs leading-6 text-slate-500">
            برای حریم خصوصی کامل و کارکرد آفلاین، از یک مدل کوچک محلی (مثل LM Studio یا Ollama) استفاده کنید. در صورت نیاز به اینترنت، از سرویس‌های ابری رایگان هم می‌توانید استفاده کنید.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <FieldWrap>
              <Label>ارائه‌دهنده هوش مصنوعی</Label>
              <Select value={settings.provider} onChange={(e) => onProviderChange(e.target.value)}>
                {AI_PROVIDERS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </Select>
            </FieldWrap>
            <FieldWrap>
              <Label hint={isLocal ? "آدرس روی سیستم شخصی شما" : "endpoint سرویس"}>آدرس سرویس (Base URL)</Label>
              <TextInput className="ltr-field" value={settings.baseUrl} onChange={(e) => set("baseUrl", e.target.value)} disabled={!isLocal && provider?.kind !== "custom"} />
            </FieldWrap>
            <FieldWrap>
              <Label hint="نام دقیق مدل بارگذاری‌شده">نام مدل</Label>
              <TextInput className="ltr-field" value={settings.model} onChange={(e) => set("model", e.target.value)} />
            </FieldWrap>
            <FieldWrap>
              <Label hint="برای مدل‌های محلی نیازی نیست">کلید API (اختیاری)</Label>
              <TextInput className="ltr-field" type="password" value={settings.apiKey || ""} onChange={(e) => set("apiKey", e.target.value)} placeholder="در صورت خالی بودن، از متغیر محیطی سرور استفاده می‌شود" />
            </FieldWrap>
            <FieldWrap>
              <Label hint="۰ تا ۱ — عدد کمتر یعنی پاسخ دقیق‌تر و کمتر خلاقانه">دمای پاسخ‌دهی (Temperature)</Label>
              <TextInput className="ltr-field" type="number" step="0.05" min="0" max="1" value={settings.temperature} onChange={(e) => set("temperature", e.target.value)} />
            </FieldWrap>
          </div>

          {isLocal ? (
            <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[#0f1522] p-4">
              <h3 className="mb-2 text-xs font-semibold text-slate-300">مدل‌های سبک پیشنهادی برای اجرای محلی (سازگار با فارسی)</h3>
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {RECOMMENDED_LOCAL_MODELS.map((m) => (
                  <li key={m.name} className="flex items-start gap-2 text-xs text-slate-500">
                    <span className="ltr-field font-medium text-emerald-400">{m.name}</span>
                    <span>— {m.note}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs leading-6 text-slate-500">
                راهنما: در <b className="text-slate-300">LM Studio</b> سرور محلی را با آدرس پیش‌فرض <code className="ltr-field">http://localhost:1234/v1</code> روشن کنید. در <b className="text-slate-300">Ollama</b> کافیست دستور
                <code className="ltr-field mx-1">ollama run qwen2.5:3b-instruct</code> را اجرا کرده و آدرس <code className="ltr-field">http://localhost:11434</code> را وارد کنید.
              </p>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[#0f1522] p-4 text-xs leading-6 text-slate-500">
              برای Groq و OpenRouter می‌توانید به‌صورت رایگان یک کلید API از سایت رسمی دریافت کنید و در فیلد بالا وارد کنید، یا آن را به‌صورت متغیر محیطی{" "}
              <code className="ltr-field">GROQ_API_KEY</code> / <code className="ltr-field">OPENROUTER_API_KEY</code> در سرور تنظیم کنید.
            </div>
          )}

          {testResult ? (
            <div className={`mt-4 rounded-xl border px-4 py-2.5 text-sm ${testResult.ok ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "border-rose-500/40 bg-rose-500/10 text-rose-300"}`}>
              {testResult.message}
            </div>
          ) : null}

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button onClick={onSave} disabled={saving}>
              {saving ? "در حال ذخیره..." : "ذخیره تنظیمات"}
            </Button>
            <Button variant="secondary" onClick={onTest} disabled={testing} type="button">
              {testing ? "در حال بررسی اتصال..." : "🔌 آزمایش اتصال"}
            </Button>
            {savedMsg ? <Badge tone="positive">ذخیره شد</Badge> : null}
          </div>
        </Card>
      )}
    </div>
  );
}
