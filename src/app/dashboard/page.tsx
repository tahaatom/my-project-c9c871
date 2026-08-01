"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { StatCard, Card } from "@/components/ui/Card";
import { Skeleton, Badge, EmptyState, Button } from "@/components/ui/Misc";
import { EquityCurveChart } from "@/components/charts/EquityCurveChart";
import { BreakdownBarChart } from "@/components/charts/BreakdownBarChart";
import { toJalaliDisplay, formatNumberFa } from "@/lib/jalali";
import type { OverviewStats, GroupStat, HiddenPattern } from "@/lib/analytics";

type StatsResponse = {
  overview: OverviewStats;
  bySetup: GroupStat[];
  bySession: GroupStat[];
  byDay: GroupStat[];
  hiddenPatterns: HiddenPattern[];
  totalTradesRaw: number;
};

type TradeRow = {
  id: number;
  symbol: string;
  direction: string;
  outcome: string;
  entryDate: string;
  rMultiple: string | null;
  pnlAmount: string | null;
  setupName: string | null;
};

export default function DashboardPage() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [recentTrades, setRecentTrades] = useState<TradeRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    async function load() {
      setLoading(true);
      const [statsRes, tradesRes] = await Promise.all([fetch("/api/stats/overview"), fetch("/api/trades")]);
      const statsData = await statsRes.json();
      const tradesData = await tradesRes.json();
      if (!ignore) {
        setStats(statsData);
        setRecentTrades((tradesData.trades || []).slice(0, 6));
        setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="grid gap-5">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-80" />
      </div>
    );
  }

  if (!stats || stats.totalTradesRaw === 0) {
    return (
      <EmptyState
        title="هنوز معامله‌ای ثبت نشده"
        description="اولین معامله خود را ثبت کنید تا داشبورد آماری و تحلیل هوش مصنوعی برایتان فعال شود."
        action={
          <Link href="/dashboard/trades/new">
            <Button>ثبت اولین معامله</Button>
          </Link>
        }
      />
    );
  }

  const { overview } = stats;

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-100">داشبورد عملکرد</h1>
          <p className="mt-1 text-sm text-slate-500">نمای کلی از عملکرد معاملاتی شما بر اساس متدولوژی ICT</p>
        </div>
        <Link href="/dashboard/trades/new">
          <Button>➕ ثبت معامله جدید</Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="نرخ برد" value={`${formatNumberFa(overview.winRate)}٪`} sub={`${overview.wins} برد از ${overview.totalTrades} معامله`} tone={overview.winRate >= 50 ? "positive" : "negative"} />
        <StatCard
          label="فاکتور سود"
          value={overview.profitFactor === null ? "∞" : formatNumberFa(overview.profitFactor)}
          sub="نسبت سود ناخالص به زیان ناخالص"
          tone={(overview.profitFactor ?? 2) >= 1.5 ? "positive" : "warning"}
        />
        <StatCard label="سود/زیان کل" value={formatNumberFa(overview.totalPnl)} sub="مجموع معاملات بسته‌شده" tone={overview.totalPnl >= 0 ? "positive" : "negative"} />
        <StatCard label="میانگین R" value={formatNumberFa(overview.avgR)} sub={`ارزش مورد انتظار: ${formatNumberFa(overview.expectancyR)} R`} tone={overview.avgR >= 0 ? "positive" : "negative"} />
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard label="بهترین معامله" value={formatNumberFa(overview.bestTrade)} tone="positive" />
        <StatCard label="بدترین معامله" value={formatNumberFa(overview.worstTrade)} tone="negative" />
        <StatCard
          label="استریک فعلی"
          value={overview.currentStreak.type === "none" ? "-" : `${overview.currentStreak.count} ${overview.currentStreak.type === "win" ? "برد" : "باخت"}`}
          tone={overview.currentStreak.type === "win" ? "positive" : overview.currentStreak.type === "loss" ? "negative" : "neutral"}
        />
        <StatCard label="بیشترین استریک برد/باخت" value={`${overview.maxWinStreak} / ${overview.maxLossStreak}`} />
      </div>

      <Card>
        <h2 className="mb-4 text-sm font-semibold text-slate-300">منحنی سرمایه (Equity Curve)</h2>
        <EquityCurveChart data={overview.equityCurve} />
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-slate-300">نرخ برد به تفکیک ستاپ ICT</h2>
          <BreakdownBarChart data={stats.bySetup} metric="winRate" />
        </Card>
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-slate-300">نرخ برد به تفکیک روز هفته</h2>
          <BreakdownBarChart data={stats.byDay} metric="winRate" />
        </Card>
      </div>

      {stats.hiddenPatterns.length > 0 ? (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-300">🔎 الگوهای پنهان شناسایی‌شده</h2>
            <Link href="/dashboard/analytics" className="text-xs text-emerald-400 hover:text-emerald-300">
              مشاهده تحلیل کامل ←
            </Link>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {stats.hiddenPatterns.slice(0, 4).map((p, i) => (
              <div key={i} className="flex items-start gap-2 rounded-xl border border-[var(--border-subtle)] bg-[#0f1522] p-3">
                <Badge tone={p.kind === "positive" ? "positive" : "negative"}>{p.kind === "positive" ? "نقطه قوت" : "نقطه ضعف"}</Badge>
                <p className="text-xs leading-6 text-slate-400">{p.description}</p>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-300">آخرین معاملات</h2>
          <Link href="/dashboard/trades" className="text-xs text-emerald-400 hover:text-emerald-300">
            مشاهده همه ←
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-right text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-xs text-slate-500">
                <th className="py-2 font-medium">تاریخ</th>
                <th className="py-2 font-medium">نماد</th>
                <th className="py-2 font-medium">جهت</th>
                <th className="py-2 font-medium">ستاپ</th>
                <th className="py-2 font-medium">نتیجه</th>
                <th className="py-2 font-medium">R</th>
                <th className="py-2 font-medium">سود/زیان</th>
              </tr>
            </thead>
            <tbody>
              {recentTrades.map((t) => (
                <tr key={t.id} className="border-b border-[var(--border-subtle)]/50 hover:bg-[#0f1522]">
                  <td className="py-2.5 text-slate-400">{toJalaliDisplay(t.entryDate)}</td>
                  <td className="ltr-field py-2.5 text-slate-200">{t.symbol}</td>
                  <td className="py-2.5">
                    <Badge tone={t.direction === "buy" ? "positive" : "negative"}>{t.direction === "buy" ? "خرید" : "فروش"}</Badge>
                  </td>
                  <td className="py-2.5 text-slate-400">{t.setupName || "-"}</td>
                  <td className="py-2.5">
                    <Badge tone={t.outcome === "win" ? "positive" : t.outcome === "loss" ? "negative" : "neutral"}>
                      {t.outcome === "win" ? "برد" : t.outcome === "loss" ? "باخت" : "سربه‌سر"}
                    </Badge>
                  </td>
                  <td className="py-2.5 tabular-nums text-slate-300">{formatNumberFa(t.rMultiple)}</td>
                  <td className={`py-2.5 tabular-nums ${parseFloat(t.pnlAmount || "0") >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
                    {formatNumberFa(t.pnlAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
