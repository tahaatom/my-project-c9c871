// موتور تحلیل و آمار ژورنال معاملاتی — محاسبات دقیق و قطعی (بدون نیاز به هوش مصنوعی)
import type { trades } from "@/db/schema";

export type TradeRow = typeof trades.$inferSelect;

export function num(v: string | number | null | undefined): number {
  if (v === null || v === undefined || v === "") return 0;
  const n = typeof v === "number" ? v : parseFloat(v);
  return Number.isFinite(n) ? n : 0;
}

export type OverviewStats = {
  totalTrades: number;
  wins: number;
  losses: number;
  breakevens: number;
  winRate: number;
  totalPnl: number;
  avgWin: number;
  avgLoss: number;
  profitFactor: number | null;
  avgR: number;
  expectancyR: number;
  bestTrade: number;
  worstTrade: number;
  currentStreak: { type: "win" | "loss" | "none"; count: number };
  maxWinStreak: number;
  maxLossStreak: number;
  equityCurve: { date: string; equity: number; pnl: number }[];
};

function sortByDate(trades: TradeRow[]) {
  return [...trades].sort((a, b) => {
    const da = `${a.entryDate}T${a.entryTime ?? "00:00:00"}`;
    const db_ = `${b.entryDate}T${b.entryTime ?? "00:00:00"}`;
    return da.localeCompare(db_);
  });
}

export function computeOverview(tradesList: TradeRow[]): OverviewStats {
  const closed = tradesList.filter((t) => t.status === "closed");
  const sorted = sortByDate(closed);

  const wins = sorted.filter((t) => t.outcome === "win");
  const losses = sorted.filter((t) => t.outcome === "loss");
  const breakevens = sorted.filter((t) => t.outcome === "breakeven");

  const totalPnl = sorted.reduce((acc, t) => acc + num(t.pnlAmount), 0);
  const grossWin = wins.reduce((acc, t) => acc + Math.max(num(t.pnlAmount), 0), 0);
  const grossLoss = Math.abs(losses.reduce((acc, t) => acc + Math.min(num(t.pnlAmount), 0), 0));

  const avgWin = wins.length ? grossWin / wins.length : 0;
  const avgLoss = losses.length ? grossLoss / losses.length : 0;
  const profitFactor = grossLoss > 0 ? grossWin / grossLoss : grossWin > 0 ? null : null;

  const rValues = sorted.map((t) => num(t.rMultiple)).filter((r) => r !== 0 || true);
  const avgR = rValues.length ? rValues.reduce((a, b) => a + b, 0) / rValues.length : 0;

  const winRate = sorted.length ? (wins.length / sorted.length) * 100 : 0;
  const lossRateForExpectancy = sorted.length ? losses.length / sorted.length : 0;
  const avgRWin = wins.length ? wins.reduce((acc, t) => acc + num(t.rMultiple), 0) / wins.length : 0;
  const avgRLoss = losses.length ? losses.reduce((acc, t) => acc + num(t.rMultiple), 0) / losses.length : 0;
  const expectancyR = (winRate / 100) * avgRWin + lossRateForExpectancy * avgRLoss;

  const pnlList = sorted.map((t) => num(t.pnlAmount));
  const bestTrade = pnlList.length ? Math.max(...pnlList) : 0;
  const worstTrade = pnlList.length ? Math.min(...pnlList) : 0;

  // equity curve
  let equity = 0;
  const equityCurve: { date: string; equity: number; pnl: number }[] = [];
  for (const t of sorted) {
    equity += num(t.pnlAmount);
    equityCurve.push({ date: String(t.exitDate ?? t.entryDate), equity: Math.round(equity * 100) / 100, pnl: num(t.pnlAmount) });
  }

  // streaks
  let currentStreakType: "win" | "loss" | "none" = "none";
  let currentStreakCount = 0;
  let maxWinStreak = 0;
  let maxLossStreak = 0;
  let runType: "win" | "loss" | "none" = "none";
  let runCount = 0;
  for (const t of sorted) {
    const isWin = t.outcome === "win";
    const isLoss = t.outcome === "loss";
    if (!isWin && !isLoss) {
      runType = "none";
      runCount = 0;
      continue;
    }
    const type = isWin ? "win" : "loss";
    if (type === runType) {
      runCount += 1;
    } else {
      runType = type;
      runCount = 1;
    }
    if (type === "win") maxWinStreak = Math.max(maxWinStreak, runCount);
    if (type === "loss") maxLossStreak = Math.max(maxLossStreak, runCount);
  }
  // current streak = trailing streak from most recent trades backwards
  for (let i = sorted.length - 1; i >= 0; i--) {
    const t = sorted[i];
    if (t.outcome === "breakeven") break;
    const type: "win" | "loss" = t.outcome === "win" ? "win" : "loss";
    if (currentStreakType === "none") {
      currentStreakType = type;
      currentStreakCount = 1;
    } else if (currentStreakType === type) {
      currentStreakCount += 1;
    } else {
      break;
    }
  }

  return {
    totalTrades: sorted.length,
    wins: wins.length,
    losses: losses.length,
    breakevens: breakevens.length,
    winRate: round(winRate),
    totalPnl: round(totalPnl),
    avgWin: round(avgWin),
    avgLoss: round(avgLoss),
    profitFactor: profitFactor !== null ? round(profitFactor) : null,
    avgR: round(avgR),
    expectancyR: round(expectancyR),
    bestTrade: round(bestTrade),
    worstTrade: round(worstTrade),
    currentStreak: { type: currentStreakType, count: currentStreakCount },
    maxWinStreak,
    maxLossStreak,
    equityCurve,
  };
}

function round(n: number, digits = 2) {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export type GroupStat = {
  key: string;
  count: number;
  wins: number;
  losses: number;
  winRate: number;
  avgR: number;
  totalPnl: number;
};

export function groupStats<T extends TradeRow>(tradesList: T[], keyFn: (t: T) => string | null | undefined): GroupStat[] {
  const closed = tradesList.filter((t) => t.status === "closed" && t.outcome !== "breakeven");
  const map = new Map<string, T[]>();
  for (const t of tradesList.filter((t) => t.status === "closed")) {
    const key = keyFn(t) || "نامشخص";
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(t);
  }
  const result: GroupStat[] = [];
  for (const [key, list] of map.entries()) {
    const wins = list.filter((t) => t.outcome === "win").length;
    const losses = list.filter((t) => t.outcome === "loss").length;
    const decisive = wins + losses;
    const totalPnl = list.reduce((acc, t) => acc + num(t.pnlAmount), 0);
    const avgR = list.length ? list.reduce((acc, t) => acc + num(t.rMultiple), 0) / list.length : 0;
    result.push({
      key,
      count: list.length,
      wins,
      losses,
      winRate: decisive ? round((wins / decisive) * 100) : 0,
      avgR: round(avgR),
      totalPnl: round(totalPnl),
    });
  }
  void closed;
  return result.sort((a, b) => b.count - a.count);
}

export function mistakeStats(tradesList: TradeRow[]): GroupStat[] {
  const closed = tradesList.filter((t) => t.status === "closed");
  const map = new Map<string, TradeRow[]>();
  for (const t of closed) {
    const mistakes = (t.mistakes as string[] | null) || [];
    for (const m of mistakes) {
      if (!map.has(m)) map.set(m, []);
      map.get(m)!.push(t);
    }
  }
  const result: GroupStat[] = [];
  for (const [key, list] of map.entries()) {
    const wins = list.filter((t) => t.outcome === "win").length;
    const losses = list.filter((t) => t.outcome === "loss").length;
    const decisive = wins + losses;
    const totalPnl = list.reduce((acc, t) => acc + num(t.pnlAmount), 0);
    const avgR = list.length ? list.reduce((acc, t) => acc + num(t.rMultiple), 0) / list.length : 0;
    result.push({
      key,
      count: list.length,
      wins,
      losses,
      winRate: decisive ? round((wins / decisive) * 100) : 0,
      avgR: round(avgR),
      totalPnl: round(totalPnl),
    });
  }
  return result.sort((a, b) => b.count - a.count);
}

export type HiddenPattern = {
  description: string;
  sampleSize: number;
  winRate: number;
  avgR: number;
  deviation: number;
  kind: "positive" | "negative";
};

const DIMENSIONS: { label: string; fn: (t: TradeRow) => string | null | undefined }[] = [
  { label: "ستاپ", fn: (t) => (t as unknown as { setupName?: string }).setupName },
  { label: "سشن", fn: (t) => t.session },
  { label: "کیل‌زون", fn: (t) => t.killzone },
  { label: "روز هفته", fn: (t) => t.dayOfWeek },
  { label: "بایاس تایم‌فریم بالا", fn: (t) => t.htfBias },
  { label: "احساس پیش از ورود", fn: (t) => t.emotionBefore },
  { label: "نماد", fn: (t) => t.symbol },
];

export function findHiddenPatterns(tradesList: (TradeRow & { setupName?: string | null })[], minSample = 4): HiddenPattern[] {
  const closed = tradesList.filter((t) => t.status === "closed" && t.outcome !== "breakeven");
  if (closed.length < minSample) return [];
  const overallWinRate = (closed.filter((t) => t.outcome === "win").length / closed.length) * 100;

  const patterns: HiddenPattern[] = [];

  for (const dim of DIMENSIONS) {
    const groups = groupStats(closed, dim.fn);
    for (const g of groups) {
      const decisive = g.wins + g.losses;
      if (decisive < minSample) continue;
      const deviation = g.winRate - overallWinRate;
      if (Math.abs(deviation) < 12) continue;
      patterns.push({
        description: `${dim.label}: «${g.key}» — نرخ برد ${g.winRate}٪ در ${decisive} معامله (میانگین کلی ${round(overallWinRate)}٪)`,
        sampleSize: decisive,
        winRate: g.winRate,
        avgR: g.avgR,
        deviation: round(deviation),
        kind: deviation >= 0 ? "positive" : "negative",
      });
    }
  }

  // مشکلات پرتکرار
  const mistakes = mistakeStats(closed);
  for (const m of mistakes) {
    const decisive = m.wins + m.losses;
    if (decisive < minSample) continue;
    const deviation = m.winRate - overallWinRate;
    if (Math.abs(deviation) < 10) continue;
    patterns.push({
      description: `اشتباه تکرارشونده «${m.key}» — هنگام وقوع این اشتباه نرخ برد ${m.winRate}٪ بوده (${decisive} معامله)`,
      sampleSize: decisive,
      winRate: m.winRate,
      avgR: m.avgR,
      deviation: round(deviation),
      kind: deviation >= 0 ? "positive" : "negative",
    });
  }

  return patterns.sort((a, b) => Math.abs(b.deviation) - Math.abs(a.deviation)).slice(0, 12);
}
