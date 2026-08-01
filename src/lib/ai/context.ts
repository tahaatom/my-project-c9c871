import type { TradeRow } from "@/lib/analytics";
import { computeOverview, groupStats, mistakeStats, findHiddenPatterns, num } from "@/lib/analytics";
import { toJalaliDisplay } from "@/lib/jalali";

export type TradeWithSetup = TradeRow & { setupName?: string | null };

const SYSTEM_PROMPT = `شما «دستیار تحلیل‌گر ژورنال معاملاتی» هستید؛ یک تحلیل‌گر متخصص در روش ICT (مفاهیم معاملاتی نهادی، سبک مایکل هادلستون) که وظیفه‌اش کمک به معامله‌گر برای شناخت نقاط قوت، ضعف و الگوهای رفتاری خودش است — دقیقا مانند یک تیم آنالیز داده که رفتار یک ورزشکار حرفه‌ای را بررسی می‌کند.

قوانین پاسخ‌دهی:
۱. همیشه به زبان فارسی روان و محاوره‌ای حرفه‌ای پاسخ بده.
۲. فقط بر اساس داده‌ها و آمار ارائه‌شده در «زمینه» صحبت کن؛ هرگز عدد یا آماری که در داده‌ها نیست را حدس نزن یا نساز.
۳. اگر داده کافی برای پاسخ به سوال وجود ندارد، صادقانه بگو و پیشنهاد بده چه اطلاعاتی باید ثبت شود.
۴. پاسخ‌ها را کوتاه، ساختاریافته و کاربردی بنویس؛ در صورت نیاز از فهرست استفاده کن.
۵. در پایان تحلیل‌های مهم، در صورت امکان یک «پیشنهاد عملی» برای بهبود عملکرد بده.
۶. تو یک مشاور مالی برای خرید و فروش نیستی؛ فقط تحلیل‌گر رفتار و عملکرد معاملاتی گذشته کاربر هستی.`;

function fmt(n: number) {
  return Number.isFinite(n) ? n.toLocaleString("fa-IR", { maximumFractionDigits: 2 }) : "0";
}

export function buildStatsSummary(trades: TradeWithSetup[]): string {
  if (trades.length === 0) {
    return "هیچ معامله‌ای هنوز ثبت نشده است.";
  }
  const overview = computeOverview(trades);
  const bySetup = groupStats(trades, (t) => t.setupName || null).slice(0, 8);
  const bySession = groupStats(trades, (t) => t.session).slice(0, 6);
  const byKillzone = groupStats(trades, (t) => t.killzone).slice(0, 6);
  const byDay = groupStats(trades, (t) => t.dayOfWeek).slice(0, 7);
  const byEmotion = groupStats(trades, (t) => t.emotionBefore).slice(0, 6);
  const mistakes = mistakeStats(trades).slice(0, 8);
  const patterns = findHiddenPatterns(trades);

  const lines: string[] = [];
  lines.push("### خلاصه آماری کلی");
  lines.push(
    `تعداد کل معاملات بسته‌شده: ${overview.totalTrades} | برد: ${overview.wins} | باخت: ${overview.losses} | سربه‌سر: ${overview.breakevens}`
  );
  lines.push(`نرخ برد: ${fmt(overview.winRate)}٪ | فاکتور سود: ${overview.profitFactor ?? "نامحدود/فاقد ضرر"} | میانگین R: ${fmt(overview.avgR)}`);
  lines.push(`ارزش مورد انتظار (Expectancy) بر حسب R: ${fmt(overview.expectancyR)}`);
  lines.push(`سود/زیان کل: ${fmt(overview.totalPnl)} | بهترین معامله: ${fmt(overview.bestTrade)} | بدترین معامله: ${fmt(overview.worstTrade)}`);
  lines.push(
    `استریک فعلی: ${overview.currentStreak.type === "win" ? "برد" : overview.currentStreak.type === "loss" ? "باخت" : "ندارد"} (${overview.currentStreak.count}) | بیشترین استریک برد: ${overview.maxWinStreak} | بیشترین استریک باخت: ${overview.maxLossStreak}`
  );

  lines.push("\n### عملکرد به تفکیک ستاپ ICT");
  for (const g of bySetup) lines.push(`- ${g.key}: ${g.count} معامله، نرخ برد ${fmt(g.winRate)}٪، میانگین R ${fmt(g.avgR)}، سود/زیان ${fmt(g.totalPnl)}`);

  lines.push("\n### عملکرد به تفکیک سشن معاملاتی");
  for (const g of bySession) lines.push(`- ${g.key}: ${g.count} معامله، نرخ برد ${fmt(g.winRate)}٪، میانگین R ${fmt(g.avgR)}`);

  lines.push("\n### عملکرد به تفکیک کیل‌زون");
  for (const g of byKillzone) lines.push(`- ${g.key}: ${g.count} معامله، نرخ برد ${fmt(g.winRate)}٪`);

  lines.push("\n### عملکرد به تفکیک روز هفته");
  for (const g of byDay) lines.push(`- ${g.key}: ${g.count} معامله، نرخ برد ${fmt(g.winRate)}٪`);

  lines.push("\n### عملکرد به تفکیک وضعیت روانی پیش از ورود");
  for (const g of byEmotion) lines.push(`- ${g.key}: ${g.count} معامله، نرخ برد ${fmt(g.winRate)}٪`);

  if (mistakes.length) {
    lines.push("\n### اشتباهات پرتکرار ثبت‌شده");
    for (const m of mistakes) lines.push(`- ${m.key}: ${m.count} بار رخ داده، نرخ برد در این حالت ${fmt(m.winRate)}٪`);
  }

  if (patterns.length) {
    lines.push("\n### الگوهای پنهان شناسایی‌شده توسط موتور آماری");
    for (const p of patterns) lines.push(`- ${p.description} (انحراف ${p.deviation > 0 ? "+" : ""}${fmt(p.deviation)}٪ نسبت به میانگین)`);
  }

  return lines.join("\n");
}

export function buildRecentTradesTable(trades: TradeWithSetup[], limit = 15): string {
  const sorted = [...trades]
    .filter((t) => t.status === "closed")
    .sort((a, b) => `${b.entryDate}${b.entryTime ?? ""}`.localeCompare(`${a.entryDate}${a.entryTime ?? ""}`))
    .slice(0, limit);

  if (sorted.length === 0) return "معامله بسته‌شده‌ای ثبت نشده است.";

  const lines = sorted.map((t) => {
    const parts = [
      toJalaliDisplay(t.entryDate),
      t.dayOfWeek || "-",
      t.symbol,
      t.direction === "buy" ? "خرید" : "فروش",
      t.setupName || "-",
      t.session,
      t.outcome === "win" ? "برد" : t.outcome === "loss" ? "باخت" : "سربه‌سر",
      `R=${fmt(num(t.rMultiple))}`,
      `PNL=${fmt(num(t.pnlAmount))}`,
    ];
    let line = "- " + parts.join(" | ");
    if (t.lessonLearned) line += ` | درس گرفته‌شده: ${t.lessonLearned.slice(0, 140)}`;
    if (t.mistakes && (t.mistakes as string[]).length) line += ` | اشتباهات: ${(t.mistakes as string[]).join("، ")}`;
    return line;
  });

  return "### آخرین معاملات ثبت‌شده\n" + lines.join("\n");
}

export function buildSystemMessage(trades: TradeWithSetup[]): string {
  return `${SYSTEM_PROMPT}\n\n=== زمینه (Context) داده‌های معاملاتی کاربر ===\n${buildStatsSummary(trades)}\n\n${buildRecentTradesTable(trades)}\n\n=== پایان زمینه ===`;
}
