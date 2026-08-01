"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/Card";
import { Button, Badge } from "@/components/ui/Misc";
import { Label, FieldWrap, Select, TextInput, TextArea, CheckboxChip, RadioPills } from "@/components/ui/Field";
import {
  MARKETS,
  SYMBOLS_BY_MARKET,
  DIRECTIONS,
  TRADE_STATUS,
  OUTCOMES,
  TIMEFRAMES,
  SESSIONS,
  KILLZONES,
  HTF_BIAS,
  MARKET_STRUCTURE,
  LIQUIDITY,
  EMOTIONS,
  DISCIPLINE_SCORES,
  MISTAKES,
} from "@/lib/constants";
import { weekdayFa } from "@/lib/jalali";

type SetupOption = { id: number; name: string; category: string };
type AccountOption = { id: number; name: string };

export type TradeFormValues = {
  id?: number;
  accountId: number | null;
  setupId: number | null;
  market: string;
  symbol: string;
  direction: "buy" | "sell";
  status: "open" | "closed";
  entryDate: string;
  entryTime: string;
  exitDate: string;
  exitTime: string;
  timeframe: string;
  session: string;
  killzone: string;
  htfBias: string;
  marketStructure: string;
  liquidity: string;
  entryPrice: string;
  exitPrice: string;
  stopLoss: string;
  takeProfit: string;
  positionSize: string;
  riskAmount: string;
  riskPercent: string;
  pnlAmount: string;
  pnlPercent: string;
  rMultiple: string;
  outcome: "win" | "loss" | "breakeven";
  emotionBefore: string;
  emotionDuring: string;
  emotionAfter: string;
  disciplineScore: number;
  mistakes: string[];
  tags: string;
  chartImageUrl: string;
  preTradeAnalysis: string;
  lessonLearned: string;
  notes: string;
};

const todayIso = () => new Date().toISOString().slice(0, 10);

export function emptyTradeForm(): TradeFormValues {
  return {
    accountId: null,
    setupId: null,
    market: MARKETS[0],
    symbol: SYMBOLS_BY_MARKET[MARKETS[0]][0],
    direction: "buy",
    status: "closed",
    entryDate: todayIso(),
    entryTime: "10:00",
    exitDate: todayIso(),
    exitTime: "11:00",
    timeframe: "15M",
    session: SESSIONS[1],
    killzone: KILLZONES[1],
    htfBias: HTF_BIAS[0],
    marketStructure: MARKET_STRUCTURE[0],
    liquidity: LIQUIDITY[0],
    entryPrice: "",
    exitPrice: "",
    stopLoss: "",
    takeProfit: "",
    positionSize: "",
    riskAmount: "",
    riskPercent: "",
    pnlAmount: "",
    pnlPercent: "",
    rMultiple: "",
    outcome: "win",
    emotionBefore: EMOTIONS[0],
    emotionDuring: EMOTIONS[0],
    emotionAfter: EMOTIONS[0],
    disciplineScore: 5,
    mistakes: [],
    tags: "",
    chartImageUrl: "",
    preTradeAnalysis: "",
    lessonLearned: "",
    notes: "",
  };
}

export function TradeForm({ initial, mode }: { initial: TradeFormValues; mode: "create" | "edit" }) {
  const router = useRouter();
  const [values, setValues] = useState<TradeFormValues>(initial);
  const [setups, setSetups] = useState<SetupOption[]>([]);
  const [accounts, setAccounts] = useState<AccountOption[]>([]);
  const [customSymbol, setCustomSymbol] = useState(!SYMBOLS_BY_MARKET[initial.market]?.includes(initial.symbol));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/setups")
      .then((r) => r.json())
      .then((d) => setSetups(d.setups || []));
    fetch("/api/accounts")
      .then((r) => r.json())
      .then((d) => setAccounts(d.accounts || []));
  }, []);

  const symbolOptions = useMemo(() => SYMBOLS_BY_MARKET[values.market] || [], [values.market]);
  const weekday = useMemo(() => (values.entryDate ? weekdayFa(values.entryDate) : "-"), [values.entryDate]);

  function set<K extends keyof TradeFormValues>(key: K, val: TradeFormValues[K]) {
    setValues((v) => ({ ...v, [key]: val }));
  }

  function toggleMistake(m: string) {
    setValues((v) => ({ ...v, mistakes: v.mistakes.includes(m) ? v.mistakes.filter((x) => x !== m) : [...v.mistakes, m] }));
  }

  function autoCalculate() {
    const entry = parseFloat(values.entryPrice);
    const exit = parseFloat(values.exitPrice);
    const stop = parseFloat(values.stopLoss);
    const size = parseFloat(values.positionSize) || 1;
    if (!Number.isFinite(entry) || !Number.isFinite(exit)) return;

    const dirMultiplier = values.direction === "buy" ? 1 : -1;
    const priceDiff = (exit - entry) * dirMultiplier;
    const pnl = priceDiff * size;

    let rMultiple: number | null = null;
    if (Number.isFinite(stop)) {
      const riskPerUnit = Math.abs(entry - stop);
      if (riskPerUnit > 0) rMultiple = priceDiff / riskPerUnit;
    }

    setValues((v) => ({
      ...v,
      pnlAmount: pnl.toFixed(2),
      rMultiple: rMultiple !== null ? rMultiple.toFixed(2) : v.rMultiple,
      outcome: pnl > 0.0001 ? "win" : pnl < -0.0001 ? "loss" : "breakeven",
    }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      accountId: values.accountId,
      setupId: values.setupId,
      market: values.market,
      symbol: values.symbol,
      direction: values.direction,
      status: values.status,
      entryDate: values.entryDate,
      entryTime: values.entryTime || null,
      exitDate: values.exitDate || null,
      exitTime: values.exitTime || null,
      timeframe: values.timeframe,
      session: values.session,
      killzone: values.killzone || null,
      htfBias: values.htfBias || null,
      marketStructure: values.marketStructure || null,
      liquidity: values.liquidity || null,
      entryPrice: values.entryPrice === "" ? null : parseFloat(values.entryPrice),
      exitPrice: values.exitPrice === "" ? null : parseFloat(values.exitPrice),
      stopLoss: values.stopLoss === "" ? null : parseFloat(values.stopLoss),
      takeProfit: values.takeProfit === "" ? null : parseFloat(values.takeProfit),
      positionSize: values.positionSize === "" ? null : parseFloat(values.positionSize),
      riskAmount: values.riskAmount === "" ? null : parseFloat(values.riskAmount),
      riskPercent: values.riskPercent === "" ? null : parseFloat(values.riskPercent),
      pnlAmount: values.pnlAmount === "" ? null : parseFloat(values.pnlAmount),
      pnlPercent: values.pnlPercent === "" ? null : parseFloat(values.pnlPercent),
      rMultiple: values.rMultiple === "" ? null : parseFloat(values.rMultiple),
      outcome: values.outcome,
      emotionBefore: values.emotionBefore || null,
      emotionDuring: values.emotionDuring || null,
      emotionAfter: values.emotionAfter || null,
      disciplineScore: values.disciplineScore,
      mistakes: values.mistakes,
      tags: values.tags
        ? values.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [],
      chartImageUrl: values.chartImageUrl || null,
      preTradeAnalysis: values.preTradeAnalysis || null,
      lessonLearned: values.lessonLearned || null,
      notes: values.notes || null,
    };

    try {
      const res = await fetch(mode === "create" ? "/api/trades" : `/api/trades/${values.id}`, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "خطا در ذخیره‌سازی معامله");
        setSubmitting(false);
        return;
      }
      router.push("/dashboard/trades");
      router.refresh();
    } catch {
      setError("خطا در برقراری ارتباط با سرور");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5 pb-10">
      {error ? <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm text-rose-300">{error}</div> : null}

      <Card>
        <SectionTitle icon="🧾" title="اطلاعات کلی معامله" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FieldWrap>
            <Label>حساب معاملاتی</Label>
            <Select value={values.accountId ?? ""} onChange={(e) => set("accountId", e.target.value ? Number(e.target.value) : null)}>
              <option value="">بدون حساب مشخص</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </Select>
          </FieldWrap>

          <FieldWrap>
            <Label>بازار</Label>
            <Select
              value={values.market}
              onChange={(e) => {
                set("market", e.target.value);
                set("symbol", SYMBOLS_BY_MARKET[e.target.value][0]);
                setCustomSymbol(false);
              }}
            >
              {MARKETS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
          </FieldWrap>

          <FieldWrap>
            <Label>نماد</Label>
            {!customSymbol ? (
              <Select
                value={values.symbol}
                onChange={(e) => {
                  if (e.target.value === "__other__") {
                    setCustomSymbol(true);
                    set("symbol", "");
                  } else set("symbol", e.target.value);
                }}
                className="ltr-field"
              >
                {symbolOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
                <option value="__other__">سایر (وارد کردن دستی)</option>
              </Select>
            ) : (
              <div className="flex gap-2">
                <TextInput className="ltr-field" value={values.symbol} onChange={(e) => set("symbol", e.target.value.toUpperCase())} placeholder="مثلا: XAUUSD" />
                <Button type="button" variant="secondary" onClick={() => setCustomSymbol(false)}>
                  لیست
                </Button>
              </div>
            )}
          </FieldWrap>

          <FieldWrap>
            <Label>وضعیت معامله</Label>
            <Select value={values.status} onChange={(e) => set("status", e.target.value as "open" | "closed")}>
              {TRADE_STATUS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Select>
          </FieldWrap>
        </div>

        <div className="mt-4">
          <Label>جهت معامله</Label>
          <RadioPills
            value={values.direction}
            onChange={(v) => set("direction", v)}
            options={[
              { value: "buy", label: "🟢 خرید (Long)", tone: "buy" },
              { value: "sell", label: "🔴 فروش (Short)", tone: "sell" },
            ]}
          />
        </div>
      </Card>

      <Card>
        <SectionTitle icon="⏱️" title="زمان‌بندی معامله" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FieldWrap>
            <Label hint={`روز: ${weekday}`}>تاریخ ورود</Label>
            <TextInput type="date" value={values.entryDate} onChange={(e) => set("entryDate", e.target.value)} required />
          </FieldWrap>
          <FieldWrap>
            <Label>ساعت ورود</Label>
            <TextInput type="time" value={values.entryTime} onChange={(e) => set("entryTime", e.target.value)} />
          </FieldWrap>
          <FieldWrap>
            <Label>تاریخ خروج</Label>
            <TextInput type="date" value={values.exitDate} onChange={(e) => set("exitDate", e.target.value)} />
          </FieldWrap>
          <FieldWrap>
            <Label>ساعت خروج</Label>
            <TextInput type="time" value={values.exitTime} onChange={(e) => set("exitTime", e.target.value)} />
          </FieldWrap>

          <FieldWrap>
            <Label>تایم‌فریم معامله</Label>
            <Select value={values.timeframe} onChange={(e) => set("timeframe", e.target.value)} className="ltr-field">
              {TIMEFRAMES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </Select>
          </FieldWrap>
          <FieldWrap>
            <Label>سشن معاملاتی</Label>
            <Select value={values.session} onChange={(e) => set("session", e.target.value)}>
              {SESSIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </FieldWrap>
          <FieldWrap className="lg:col-span-2">
            <Label>کیل‌زون (Kill Zone)</Label>
            <Select value={values.killzone} onChange={(e) => set("killzone", e.target.value)}>
              {KILLZONES.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </Select>
          </FieldWrap>
        </div>
      </Card>

      <Card>
        <SectionTitle icon="🧠" title="تحلیل ساختاری ICT" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FieldWrap>
            <Label>بایاس تایم‌فریم بالا (HTF Bias)</Label>
            <Select value={values.htfBias} onChange={(e) => set("htfBias", e.target.value)}>
              {HTF_BIAS.map((h) => (
                <option key={h} value={h}>
                  {h}
                </option>
              ))}
            </Select>
          </FieldWrap>
          <FieldWrap>
            <Label>ساختار بازار</Label>
            <Select value={values.marketStructure} onChange={(e) => set("marketStructure", e.target.value)}>
              {MARKET_STRUCTURE.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Select>
          </FieldWrap>
          <FieldWrap>
            <Label>لیکویدیتی برداشت‌شده</Label>
            <Select value={values.liquidity} onChange={(e) => set("liquidity", e.target.value)}>
              {LIQUIDITY.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </Select>
          </FieldWrap>
          <FieldWrap>
            <Label>ستاپ / مدل ورود (پلی‌بوک)</Label>
            <Select value={values.setupId ?? ""} onChange={(e) => set("setupId", e.target.value ? Number(e.target.value) : null)}>
              <option value="">انتخاب نشده</option>
              {setups.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </FieldWrap>
        </div>
      </Card>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <SectionTitle icon="💰" title="قیمت‌ها، حجم و نتیجه" />
          <Button type="button" variant="secondary" onClick={autoCalculate}>
            🧮 محاسبه خودکار سود/زیان و R
          </Button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FieldWrap>
            <Label>قیمت ورود</Label>
            <TextInput className="ltr-field" inputMode="decimal" value={values.entryPrice} onChange={(e) => set("entryPrice", e.target.value)} placeholder="0.00000" />
          </FieldWrap>
          <FieldWrap>
            <Label>قیمت خروج</Label>
            <TextInput className="ltr-field" inputMode="decimal" value={values.exitPrice} onChange={(e) => set("exitPrice", e.target.value)} placeholder="0.00000" />
          </FieldWrap>
          <FieldWrap>
            <Label>حد ضرر (Stop Loss)</Label>
            <TextInput className="ltr-field" inputMode="decimal" value={values.stopLoss} onChange={(e) => set("stopLoss", e.target.value)} placeholder="0.00000" />
          </FieldWrap>
          <FieldWrap>
            <Label>حد سود (Take Profit)</Label>
            <TextInput className="ltr-field" inputMode="decimal" value={values.takeProfit} onChange={(e) => set("takeProfit", e.target.value)} placeholder="0.00000" />
          </FieldWrap>

          <FieldWrap>
            <Label>حجم معامله (لات/یونیت)</Label>
            <TextInput className="ltr-field" inputMode="decimal" value={values.positionSize} onChange={(e) => set("positionSize", e.target.value)} placeholder="1.00" />
          </FieldWrap>
          <FieldWrap>
            <Label>مبلغ ریسک‌شده ($)</Label>
            <TextInput className="ltr-field" inputMode="decimal" value={values.riskAmount} onChange={(e) => set("riskAmount", e.target.value)} />
          </FieldWrap>
          <FieldWrap>
            <Label>درصد ریسک از حساب (٪)</Label>
            <TextInput className="ltr-field" inputMode="decimal" value={values.riskPercent} onChange={(e) => set("riskPercent", e.target.value)} />
          </FieldWrap>
          <FieldWrap>
            <Label>نتیجه معامله</Label>
            <Select value={values.outcome} onChange={(e) => set("outcome", e.target.value as TradeFormValues["outcome"])}>
              {OUTCOMES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </Select>
          </FieldWrap>

          <FieldWrap>
            <Label>سود/زیان نهایی ($)</Label>
            <TextInput className="ltr-field" inputMode="decimal" value={values.pnlAmount} onChange={(e) => set("pnlAmount", e.target.value)} />
          </FieldWrap>
          <FieldWrap>
            <Label>سود/زیان (٪ حساب)</Label>
            <TextInput className="ltr-field" inputMode="decimal" value={values.pnlPercent} onChange={(e) => set("pnlPercent", e.target.value)} />
          </FieldWrap>
          <FieldWrap>
            <Label>مقدار R (ریوارد به ریسک)</Label>
            <TextInput className="ltr-field" inputMode="decimal" value={values.rMultiple} onChange={(e) => set("rMultiple", e.target.value)} placeholder="مثلا 2.5" />
          </FieldWrap>
        </div>
      </Card>

      <Card>
        <SectionTitle icon="🧘" title="روانشناسی و انضباط معاملاتی" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FieldWrap>
            <Label>احساس پیش از ورود</Label>
            <Select value={values.emotionBefore} onChange={(e) => set("emotionBefore", e.target.value)}>
              {EMOTIONS.map((e_) => (
                <option key={e_} value={e_}>
                  {e_}
                </option>
              ))}
            </Select>
          </FieldWrap>
          <FieldWrap>
            <Label>احساس حین معامله</Label>
            <Select value={values.emotionDuring} onChange={(e) => set("emotionDuring", e.target.value)}>
              {EMOTIONS.map((e_) => (
                <option key={e_} value={e_}>
                  {e_}
                </option>
              ))}
            </Select>
          </FieldWrap>
          <FieldWrap>
            <Label>احساس پس از معامله</Label>
            <Select value={values.emotionAfter} onChange={(e) => set("emotionAfter", e.target.value)}>
              {EMOTIONS.map((e_) => (
                <option key={e_} value={e_}>
                  {e_}
                </option>
              ))}
            </Select>
          </FieldWrap>
          <FieldWrap>
            <Label>امتیاز انضباط معاملاتی</Label>
            <Select value={values.disciplineScore} onChange={(e) => set("disciplineScore", Number(e.target.value))}>
              {DISCIPLINE_SCORES.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </Select>
          </FieldWrap>
        </div>

        <div className="mt-4">
          <Label hint="در صورت وجود انتخاب کنید">اشتباهات رخ‌داده در این معامله</Label>
          <div className="flex flex-wrap gap-2">
            {MISTAKES.map((m) => (
              <CheckboxChip key={m} label={m} checked={values.mistakes.includes(m)} onChange={() => toggleMistake(m)} />
            ))}
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle icon="📝" title="یادداشت‌ها و تحلیل چارت" />
        <div className="grid gap-4">
          <FieldWrap>
            <Label>تحلیل چارت پیش از ورود</Label>
            <TextArea value={values.preTradeAnalysis} onChange={(e) => set("preTradeAnalysis", e.target.value)} placeholder="تحلیل ساختار، لیکویدیتی و دلیل ورود را بنویسید..." />
          </FieldWrap>
          <FieldWrap>
            <Label>درس‌های گرفته‌شده</Label>
            <TextArea value={values.lessonLearned} onChange={(e) => set("lessonLearned", e.target.value)} placeholder="از این معامله چه درسی گرفتید؟" />
          </FieldWrap>
          <FieldWrap>
            <Label>توضیحات تکمیلی</Label>
            <TextArea value={values.notes} onChange={(e) => set("notes", e.target.value)} />
          </FieldWrap>
          <div className="grid gap-4 sm:grid-cols-2">
            <FieldWrap>
              <Label hint="اختیاری">لینک تصویر چارت</Label>
              <TextInput className="ltr-field" value={values.chartImageUrl} onChange={(e) => set("chartImageUrl", e.target.value)} placeholder="https://..." />
            </FieldWrap>
            <FieldWrap>
              <Label hint="با ویرگول جدا کنید">برچسب‌ها</Label>
              <TextInput value={values.tags} onChange={(e) => set("tags", e.target.value)} placeholder="مثلا: پرریسک, تست‌شده" />
            </FieldWrap>
          </div>
        </div>
      </Card>

      <div className="sticky bottom-4 flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-panel)]/95 p-4 backdrop-blur">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Badge tone={values.outcome === "win" ? "positive" : values.outcome === "loss" ? "negative" : "neutral"}>
            {values.outcome === "win" ? "برد" : values.outcome === "loss" ? "باخت" : "سربه‌سر"}
          </Badge>
          پیش‌نمایش نتیجه معامله
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={() => router.push("/dashboard/trades")}>
            انصراف
          </Button>
          <Button type="submit" disabled={submitting}>
            {submitting ? "در حال ذخیره..." : mode === "create" ? "ثبت معامله" : "ذخیره تغییرات"}
          </Button>
        </div>
      </div>
    </form>
  );
}

function SectionTitle({ icon, title }: { icon: string; title: string }) {
  return (
    <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-200">
      <span>{icon}</span>
      {title}
    </h2>
  );
}
