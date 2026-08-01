"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card } from "@/components/ui/Card";
import { Button, Badge, EmptyState, Skeleton } from "@/components/ui/Misc";
import { Select } from "@/components/ui/Field";
import { toJalaliDisplay, formatNumberFa } from "@/lib/jalali";
import { OUTCOMES, TRADE_STATUS } from "@/lib/constants";

type TradeRow = {
  id: number;
  symbol: string;
  market: string;
  direction: string;
  outcome: string;
  status: string;
  entryDate: string;
  session: string;
  rMultiple: string | null;
  pnlAmount: string | null;
  setupName: string | null;
  accountName: string | null;
};

export default function TradesListPage() {
  const [trades, setTrades] = useState<TradeRow[] | null>(null);
  const [outcomeFilter, setOutcomeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function load() {
    const params = new URLSearchParams();
    if (outcomeFilter) params.set("outcome", outcomeFilter);
    if (statusFilter) params.set("status", statusFilter);
    const res = await fetch(`/api/trades?${params.toString()}`);
    const data = await res.json();
    setTrades(data.trades || []);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [outcomeFilter, statusFilter]);

  async function handleDelete(id: number) {
    if (!confirm("آیا از حذف این معامله مطمئن هستید؟")) return;
    setDeletingId(id);
    const prev = trades;
    setTrades((t) => (t ? t.filter((x) => x.id !== id) : t));
    const res = await fetch(`/api/trades/${id}`, { method: "DELETE" });
    if (!res.ok) setTrades(prev);
    setDeletingId(null);
  }

  const summary = useMemo(() => {
    if (!trades) return null;
    const closed = trades.filter((t) => t.status === "closed");
    const wins = closed.filter((t) => t.outcome === "win").length;
    return { total: trades.length, wins, closed: closed.length };
  }, [trades]);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-100">تاریخچه معاملات</h1>
          {summary ? (
            <p className="mt-1 text-sm text-slate-500">
              {formatNumberFa(summary.total)} معامله ثبت‌شده — {formatNumberFa(summary.wins)} برد از {formatNumberFa(summary.closed)} معامله بسته‌شده
            </p>
          ) : null}
        </div>
        <Link href="/dashboard/trades/new">
          <Button>➕ ثبت معامله جدید</Button>
        </Link>
      </div>

      <Card className="flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-48">
          <Select value={outcomeFilter} onChange={(e) => setOutcomeFilter(e.target.value)}>
            <option value="">همه نتایج</option>
            {OUTCOMES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>
        <div className="w-full sm:w-48">
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">همه وضعیت‌ها</option>
            {TRADE_STATUS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
        </div>
      </Card>

      {!trades ? (
        <Skeleton className="h-96" />
      ) : trades.length === 0 ? (
        <EmptyState
          title="معامله‌ای یافت نشد"
          description="هیچ معامله‌ای مطابق فیلتر انتخابی ثبت نشده است."
          action={
            <Link href="/dashboard/trades/new">
              <Button>ثبت معامله جدید</Button>
            </Link>
          }
        />
      ) : (
        <Card className="!p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-right text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs text-slate-500">
                  <th className="px-4 py-3 font-medium">تاریخ</th>
                  <th className="px-4 py-3 font-medium">نماد</th>
                  <th className="px-4 py-3 font-medium">جهت</th>
                  <th className="px-4 py-3 font-medium">حساب</th>
                  <th className="px-4 py-3 font-medium">ستاپ</th>
                  <th className="px-4 py-3 font-medium">سشن</th>
                  <th className="px-4 py-3 font-medium">وضعیت</th>
                  <th className="px-4 py-3 font-medium">نتیجه</th>
                  <th className="px-4 py-3 font-medium">R</th>
                  <th className="px-4 py-3 font-medium">سود/زیان</th>
                  <th className="px-4 py-3 font-medium">عملیات</th>
                </tr>
              </thead>
              <tbody>
                {trades.map((t) => (
                  <tr key={t.id} className="border-b border-[var(--border-subtle)]/50 hover:bg-[#0f1522]">
                    <td className="px-4 py-3 text-slate-400">{toJalaliDisplay(t.entryDate)}</td>
                    <td className="ltr-field px-4 py-3 font-medium text-slate-200">{t.symbol}</td>
                    <td className="px-4 py-3">
                      <Badge tone={t.direction === "buy" ? "positive" : "negative"}>{t.direction === "buy" ? "خرید" : "فروش"}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-400">{t.accountName || "-"}</td>
                    <td className="px-4 py-3 text-slate-400">{t.setupName || "-"}</td>
                    <td className="px-4 py-3 text-slate-400">{t.session}</td>
                    <td className="px-4 py-3 text-slate-400">{t.status === "open" ? "باز" : "بسته"}</td>
                    <td className="px-4 py-3">
                      <Badge tone={t.outcome === "win" ? "positive" : t.outcome === "loss" ? "negative" : "neutral"}>
                        {t.outcome === "win" ? "برد" : t.outcome === "loss" ? "باخت" : "سربه‌سر"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 tabular-nums text-slate-300">{formatNumberFa(t.rMultiple)}</td>
                    <td className={`px-4 py-3 tabular-nums ${parseFloat(t.pnlAmount || "0") >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                      {formatNumberFa(t.pnlAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <Link href={`/dashboard/trades/${t.id}`}>
                          <Button variant="secondary" className="!px-2.5 !py-1.5 text-xs">
                            ویرایش
                          </Button>
                        </Link>
                        <Button variant="danger" className="!px-2.5 !py-1.5 text-xs" onClick={() => handleDelete(t.id)} disabled={deletingId === t.id}>
                          حذف
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
