"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { TradeForm, type TradeFormValues } from "@/components/trades/TradeForm";
import { Skeleton, Button } from "@/components/ui/Misc";

export default function EditTradePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [values, setValues] = useState<TradeFormValues | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch(`/api/trades/${params.id}`)
      .then(async (r) => {
        if (!r.ok) {
          setNotFound(true);
          return;
        }
        const data = await r.json();
        const t = data.trade;
        setValues({
          id: t.id,
          accountId: t.accountId,
          setupId: t.setupId,
          market: t.market,
          symbol: t.symbol,
          direction: t.direction,
          status: t.status,
          entryDate: t.entryDate,
          entryTime: (t.entryTime || "").slice(0, 5),
          exitDate: t.exitDate || "",
          exitTime: (t.exitTime || "").slice(0, 5),
          timeframe: t.timeframe,
          session: t.session,
          killzone: t.killzone || "",
          htfBias: t.htfBias || "",
          marketStructure: t.marketStructure || "",
          liquidity: t.liquidity || "",
          entryPrice: t.entryPrice ?? "",
          exitPrice: t.exitPrice ?? "",
          stopLoss: t.stopLoss ?? "",
          takeProfit: t.takeProfit ?? "",
          positionSize: t.positionSize ?? "",
          riskAmount: t.riskAmount ?? "",
          riskPercent: t.riskPercent ?? "",
          pnlAmount: t.pnlAmount ?? "",
          pnlPercent: t.pnlPercent ?? "",
          rMultiple: t.rMultiple ?? "",
          outcome: t.outcome,
          emotionBefore: t.emotionBefore || "",
          emotionDuring: t.emotionDuring || "",
          emotionAfter: t.emotionAfter || "",
          disciplineScore: t.disciplineScore ?? 5,
          mistakes: t.mistakes || [],
          tags: (t.tags || []).join(", "),
          chartImageUrl: t.chartImageUrl || "",
          preTradeAnalysis: t.preTradeAnalysis || "",
          lessonLearned: t.lessonLearned || "",
          notes: t.notes || "",
        });
      })
      .catch(() => setNotFound(true));
  }, [params.id]);

  async function handleDelete() {
    if (!confirm("آیا از حذف این معامله مطمئن هستید؟")) return;
    setDeleting(true);
    await fetch(`/api/trades/${params.id}`, { method: "DELETE" });
    router.push("/dashboard/trades");
    router.refresh();
  }

  if (notFound) {
    return <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-300">این معامله یافت نشد.</div>;
  }

  if (!values) {
    return (
      <div className="grid gap-4">
        <Skeleton className="h-10 w-60" />
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-100">ویرایش معامله</h1>
          <p className="mt-1 text-sm text-slate-500">
            {values.symbol} — {values.entryDate}
          </p>
        </div>
        <Button variant="danger" onClick={handleDelete} disabled={deleting} type="button">
          {deleting ? "در حال حذف..." : "🗑 حذف معامله"}
        </Button>
      </div>
      <TradeForm mode="edit" initial={values} />
    </div>
  );
}
