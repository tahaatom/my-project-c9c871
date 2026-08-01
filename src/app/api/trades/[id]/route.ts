import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { trades, setups, accounts } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { tradeSchema } from "@/lib/validation";
import { weekdayFa } from "@/lib/jalali";
import { and, eq } from "drizzle-orm";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const session = await requireUser();
    const { id } = await params;
    const rows = await db
      .select({ trade: trades, setupName: setups.name, accountName: accounts.name })
      .from(trades)
      .leftJoin(setups, eq(trades.setupId, setups.id))
      .leftJoin(accounts, eq(trades.accountId, accounts.id))
      .where(and(eq(trades.id, Number(id)), eq(trades.userId, session.userId)))
      .limit(1);
    const row = rows[0];
    if (!row) return NextResponse.json({ error: "معامله یافت نشد" }, { status: 404 });
    return NextResponse.json({ trade: { ...row.trade, setupName: row.setupName, accountName: row.accountName } });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const session = await requireUser();
    const { id } = await params;
    const body = await req.json();
    const parsed = tradeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "اطلاعات نامعتبر است" }, { status: 400 });
    }
    const data = parsed.data;
    const dayOfWeek = weekdayFa(data.entryDate);
    const toStr = (n: number | null | undefined) => (n === null || n === undefined ? null : String(n));

    const [updated] = await db
      .update(trades)
      .set({
        accountId: data.accountId ?? null,
        setupId: data.setupId ?? null,
        market: data.market,
        symbol: data.symbol,
        direction: data.direction,
        status: data.status,
        entryDate: data.entryDate,
        entryTime: data.entryTime || null,
        exitDate: data.exitDate || null,
        exitTime: data.exitTime || null,
        dayOfWeek,
        timeframe: data.timeframe,
        session: data.session,
        killzone: data.killzone || null,
        htfBias: data.htfBias || null,
        marketStructure: data.marketStructure || null,
        liquidity: data.liquidity || null,
        entryPrice: toStr(data.entryPrice),
        exitPrice: toStr(data.exitPrice),
        stopLoss: toStr(data.stopLoss),
        takeProfit: toStr(data.takeProfit),
        positionSize: toStr(data.positionSize),
        riskAmount: toStr(data.riskAmount),
        riskPercent: toStr(data.riskPercent),
        pnlAmount: toStr(data.pnlAmount),
        pnlPercent: toStr(data.pnlPercent),
        rMultiple: toStr(data.rMultiple),
        outcome: data.outcome,
        emotionBefore: data.emotionBefore || null,
        emotionDuring: data.emotionDuring || null,
        emotionAfter: data.emotionAfter || null,
        disciplineScore: data.disciplineScore ?? null,
        mistakes: data.mistakes || [],
        tags: data.tags || [],
        chartImageUrl: data.chartImageUrl || null,
        preTradeAnalysis: data.preTradeAnalysis || null,
        lessonLearned: data.lessonLearned || null,
        notes: data.notes || null,
        updatedAt: new Date(),
      })
      .where(and(eq(trades.id, Number(id)), eq(trades.userId, session.userId)))
      .returning();

    if (!updated) return NextResponse.json({ error: "معامله یافت نشد" }, { status: 404 });
    return NextResponse.json({ trade: updated });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور در به‌روزرسانی معامله" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const session = await requireUser();
    const { id } = await params;
    const [deleted] = await db
      .delete(trades)
      .where(and(eq(trades.id, Number(id)), eq(trades.userId, session.userId)))
      .returning();
    if (!deleted) return NextResponse.json({ error: "معامله یافت نشد" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور در حذف معامله" }, { status: 500 });
  }
}
