"use client";

import { useEffect, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Skeleton, Badge, EmptyState, Button } from "@/components/ui/Misc";
import { BreakdownBarChart } from "@/components/charts/BreakdownBarChart";
import { formatNumberFa } from "@/lib/jalali";
import type { OverviewStats, GroupStat, HiddenPattern } from "@/lib/analytics";
import Link from "next/link";

type StatsResponse = {
  overview: OverviewStats;
  bySetup: GroupStat[];
  bySession: GroupStat[];
  byKillzone: GroupStat[];
  byDay: GroupStat[];
  byEmotion: GroupStat[];
  bySymbol: GroupStat[];
  byDirection: GroupStat[];
  mistakes: GroupStat[];
  hiddenPatterns: HiddenPattern[];
  totalTradesRaw: number;
};

export default function AnalyticsPage() {
  const [stats, setStats] = useState<StatsResponse | null>(null);

  useEffect(() => {
    fetch("/api/stats/overview")
      .then((r) => r.json())
      .then(setStats);
  }, []);

  if (!stats) return <Skeleton className="h-96" />;

  if (stats.totalTradesRaw === 0) {
    return (
      <EmptyState
        title="داده‌ای برای تحلیل وجود ندارد"
        description="پس از ثبت چند معامله، تحلیل عمیق و الگوهای پنهان رفتاری در این صفحه نمایش داده می‌شود."
        action={
          <Link href="/dashboard/trades/new">
            <Button>ثبت معامله جدید</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div>
        <h1 className="text-xl font-bold text-slate-100">تحلیل و آمار عمیق</h1>
        <p className="mt-1 text-sm text-slate-500">همانند یک تیم پژوهشی که رفتار بازیکن حرفه‌ای را رصد می‌کند — نقاط قوت، ضعف و الگوهای رفتاری شما.</p>
      </div>

      {stats.hiddenPatterns.length > 0 ? (
        <Card>
          <h2 className="mb-4 text-sm font-semibold text-slate-300">🔎 الگوهای پنهان تکرارشونده</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {stats.hiddenPatterns.map((p, i) => (
              <div key={i} className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[#0f1522] p-4">
                <Badge tone={p.kind === "positive" ? "positive" : "negative"}>{p.kind === "positive" ? "نقطه قوت" : "نقطه ضعف"}</Badge>
                <div>
                  <p className="text-sm leading-6 text-slate-300">{p.description}</p>
                  <p className="mt-1 text-xs text-slate-500">میانگین R در این الگو: {formatNumberFa(p.avgR)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <Card>
          <p className="text-sm text-slate-500">با ثبت معاملات بیشتر، موتور تحلیل قادر خواهد بود الگوهای پنهان معنادار را شناسایی کند (حداقل ۴ معامله در هر دسته لازم است).</p>
        </Card>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <BreakdownCard title="نرخ برد به تفکیک ستاپ ICT" data={stats.bySetup} />
        <BreakdownCard title="نرخ برد به تفکیک سشن معاملاتی" data={stats.bySession} />
        <BreakdownCard title="نرخ برد به تفکیک کیل‌زون" data={stats.byKillzone} />
        <BreakdownCard title="نرخ برد به تفکیک روز هفته" data={stats.byDay} />
        <BreakdownCard title="نرخ برد به تفکیک وضعیت روانی" data={stats.byEmotion} />
        <BreakdownCard title="نرخ برد به تفکیک نماد" data={stats.bySymbol} />
      </div>

      <Card>
        <h2 className="mb-4 text-sm font-semibold text-slate-300">اشتباهات پرتکرار و تاثیر آن‌ها بر نتیجه</h2>
        {stats.mistakes.length === 0 ? (
          <p className="text-sm text-slate-500">اشتباه ثبت‌شده‌ای وجود ندارد — همینطور ادامه دهید! 🎉</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[500px] text-right text-sm">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs text-slate-500">
                  <th className="py-2 font-medium">اشتباه</th>
                  <th className="py-2 font-medium">تعداد وقوع</th>
                  <th className="py-2 font-medium">نرخ برد در این حالت</th>
                  <th className="py-2 font-medium">میانگین R</th>
                  <th className="py-2 font-medium">اثر مالی</th>
                </tr>
              </thead>
              <tbody>
                {stats.mistakes.map((m) => (
                  <tr key={m.key} className="border-b border-[var(--border-subtle)]/50">
                    <td className="py-2.5 text-slate-200">{m.key}</td>
                    <td className="py-2.5 tabular-nums text-slate-400">{formatNumberFa(m.count, 0)}</td>
                    <td className="py-2.5">
                      <Badge tone={m.winRate >= 50 ? "positive" : "negative"}>{formatNumberFa(m.winRate)}٪</Badge>
                    </td>
                    <td className="py-2.5 tabular-nums text-slate-400">{formatNumberFa(m.avgR)}</td>
                    <td className={`py-2.5 tabular-nums ${m.totalPnl >= 0 ? "text-emerald-400" : "text-rose-400"}`}>{formatNumberFa(m.totalPnl)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

function BreakdownCard({ title, data }: { title: string; data: GroupStat[] }) {
  return (
    <Card>
      <h2 className="mb-4 text-sm font-semibold text-slate-300">{title}</h2>
      {data.length === 0 ? <p className="text-sm text-slate-500">داده‌ای موجود نیست.</p> : <BreakdownBarChart data={data} metric="winRate" />}
    </Card>
  );
}
