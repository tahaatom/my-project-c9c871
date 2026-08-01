import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { getUserTradesWithSetup } from "@/lib/data/trades";
import { computeOverview, groupStats, mistakeStats, findHiddenPatterns } from "@/lib/analytics";

export async function GET() {
  try {
    const session = await requireUser();
    const tradesList = await getUserTradesWithSetup(session.userId);

    const overview = computeOverview(tradesList);
    const bySetup = groupStats(tradesList, (t) => t.setupName || null);
    const bySession = groupStats(tradesList, (t) => t.session);
    const byKillzone = groupStats(tradesList, (t) => t.killzone);
    const byDay = groupStats(tradesList, (t) => t.dayOfWeek);
    const byEmotion = groupStats(tradesList, (t) => t.emotionBefore);
    const bySymbol = groupStats(tradesList, (t) => t.symbol);
    const byDirection = groupStats(tradesList, (t) => (t.direction === "buy" ? "خرید" : "فروش"));
    const mistakes = mistakeStats(tradesList);
    const hiddenPatterns = findHiddenPatterns(tradesList);

    return NextResponse.json({
      overview,
      bySetup,
      bySession,
      byKillzone,
      byDay,
      byEmotion,
      bySymbol,
      byDirection,
      mistakes,
      hiddenPatterns,
      totalTradesRaw: tradesList.length,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
