import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { trades, setups, accounts } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { tradeSchema } from "@/lib/validation";
import { weekdayFa } from "@/lib/jalali";
import { and, desc, eq } from "drizzle-orm";

export async function GET(req: NextRequest) {
  try {
    const session = await requireUser();
    const { searchParams } = new URL(req.url);
    const setupId = searchParams.get("setupId");
    const accountId = searchParams.get("accountId");
    const outcome = searchParams.get("outcome");
    const status = searchParams.get("status");

    const conditions = [eq(trades.userId, session.userId)];
    if (setupId) conditions.push(eq(trades.setupId, Number(setupId)));
    if (accountId) conditions.push(eq(trades.accountId, Number(accountId)));
    if (outcome) conditions.push(eq(trades.outcome, outcome));
    if (status) conditions.push(eq(trades.status, status));

    const rows = await db
      .select({
        trade: trades,
        setupName: setups.name,
        accountName: accounts.name,
      })
      .from(trades)
      .leftJoin(setups, eq(trades.setupId, setups.id))
      .leftJoin(accounts, eq(trades.accountId, accounts.id))
      .where(and(...conditions))
      .orderBy(desc(trades.entryDate), desc(trades.entryTime));

    const result = rows.map((r) => ({ ...r.trade, setupName: r.setupName, accountName: r.accountName }));
    return NextResponse.json({ trades: result });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    }
    console.error(err);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const parsed = tradeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "اطلاعات نامعتبر است" }, { status: 400 });
    }
    const data = parsed.data;
    const dayOfWeek = weekdayFa(data.entryDate);

    const toStr = (n: number | null | undefined) => (n === null || n === undefined ? null : String(n));

    const [inserted] = await db
      .insert(trades)
      .values({
        userId: session.userId,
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
      })
      .returning();

    return NextResponse.json({ trade: inserted });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    }
    console.error(err);
    return NextResponse.json({ error: "خطای سرور در ثبت معامله" }, { status: 500 });
  }
}
