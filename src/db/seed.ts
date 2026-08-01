import { db } from "@/db";
import { users, accounts, setups, trades, aiSettings, chatConversations, chatMessages } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import { DEFAULT_SETUPS, SYMBOLS_BY_MARKET, WEEKDAYS_FA } from "@/lib/constants";
import { eq, sql } from "drizzle-orm";

function rand(min: number, max: number) {
  return Math.random() * (max - min) + min;
}
function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
function weighted<T>(items: { value: T; weight: number }[]): T {
  const total = items.reduce((a, b) => a + b.weight, 0);
  let r = Math.random() * total;
  for (const it of items) {
    if (r < it.weight) return it.value;
    r -= it.weight;
  }
  return items[items.length - 1].value;
}

const BASE_PRICE: Record<string, number> = {
  EURUSD: 1.085, GBPUSD: 1.265, USDJPY: 151.2, USDCHF: 0.905, AUDUSD: 0.655, NZDUSD: 0.605, USDCAD: 1.355, EURJPY: 163.5, GBPJPY: 191.2,
  XAUUSD: 2360, XAGUSD: 27.8, XPTUSD: 950,
  US30: 39200, NAS100: 18300, SPX500: 5250, GER40: 18100, UK100: 7900, JPN225: 38500,
  BTCUSD: 65500, ETHUSD: 3450, SOLUSD: 145, BNBUSD: 590, XRPUSD: 0.52,
  AAPL: 190, TSLA: 178, MSFT: 415, AMZN: 178, GOOGL: 165, NVDA: 880,
  USOIL: 78.5, UKOIL: 82.3, NATGAS: 2.1,
};

const KILLZONES_LIST = [
  "کیل‌زون آسیا (Asian KZ)",
  "کیل‌زون افتتاح لندن (London Open KZ)",
  "کیل‌زون صبح نیویورک (NY AM KZ)",
  "لانچ نیویورک (NY Lunch)",
  "کیل‌زون بعدازظهر نیویورک (NY PM KZ)",
  "کیل‌زون بسته‌شدن لندن (London Close KZ)",
  "سیلور بولت (Silver Bullet 10-11 NY)",
];

const PRE_ANALYSIS_SAMPLES = [
  "بایاس روزانه صعودی بود، منتظر برداشت لیکویدیتی سمت فروش و شکل‌گیری بلاک سفارش روی تایم‌فریم ۱۵ دقیقه ماندم.",
  "قبل از افتتاح لندن یک لیکویدیتی سمت خرید روی سقف دیروز شناسایی شد؛ منتظر Judas Swing و بازگشت به FVG بودم.",
  "ساختار بازار در تایم‌فریم ۴ ساعته نزولی بود، دنبال CHoCH در تایم‌فریم پایین برای ورود فروش بودم.",
  "قبل از خبر مهم اقتصادی وارد معامله نشدم و منتظر واکنش بازار پس از انتشار خبر ماندم.",
  "دو دارایی هم‌بسته واگرایی SMT نشان دادند که تاییدیه خوبی برای جهت معامله بود.",
  "قیمت به OTE ناحیه فیبوناچی ۶۲-۷۹ درصد رسید و یک Order Block تازه شکل گرفت.",
  "بدون تحلیل چند تایم‌فریم و صرفا بر اساس احساس وارد شدم که اشتباه بود.",
  "الگوی Power of Three به‌خوبی در طول روز شکل گرفت: تجمع در آسیا، دستکاری در افتتاح لندن، توزیع در نیویورک.",
];

const LESSON_WIN_SAMPLES = [
  "صبر برای تاییدیه ساختاری نتیجه داد؛ باید همیشه منتظر کیل‌زون درست بمانم.",
  "رعایت دقیق حدضرر و عدم جابجایی آن باعث حفظ سرمایه و رشد پیوسته شد.",
  "این ستاپ در کیل‌زون نیویورک بارها جواب داده؛ باید تمرکز بیشتری روی آن بگذارم.",
  "خروج پله‌ای در تارگت اول باعث قفل شدن سود بدون از دست دادن حرکت اصلی شد.",
];

const LESSON_LOSS_SAMPLES = [
  "ورود زودهنگام قبل از تایید کامل ساختار باعث ضرر شد؛ باید صبورتر باشم.",
  "حجم معامله بیشتر از پلن ریسک بود که ضرر را بزرگ‌تر از حد مجاز کرد.",
  "این معامله انتقامی بعد از ضرر قبلی بود و از پلن معاملاتی پیروی نکردم.",
  "بدون توجه به خبر اقتصادی مهم وارد شدم و نوسان شدید باعث ضرر شد.",
  "حدضرر را جابجا کردم تا فرصت بیشتری بدهم که نتیجه‌اش ضرر بزرگ‌تر بود.",
];

export async function seedDatabase() {
  const existing = await db.select({ count: sql<number>`count(*)` }).from(users);
  const count = Number(existing[0]?.count ?? 0);
  if (count > 0) {
    return { seeded: false };
  }

  const passwordHash = await hashPassword("demo1234");
  const [demoUser] = await db
    .insert(users)
    .values({ name: "معامله‌گر نمونه", email: "demo@ictjournal.ir", passwordHash })
    .returning();

  const accountRows = await db
    .insert(accounts)
    .values([
      { userId: demoUser.id, name: "حساب اصلی FTMO", broker: "FTMO", accountType: "prop_funded", currency: "USD", initialBalance: "100000" },
      { userId: demoUser.id, name: "حساب شخصی", broker: "IC Markets", accountType: "real", currency: "USD", initialBalance: "10000" },
      { userId: demoUser.id, name: "چالش پراپ جدید", broker: "The5ers", accountType: "prop_challenge", currency: "USD", initialBalance: "25000" },
    ])
    .returning();

  const setupRows = await db
    .insert(setups)
    .values(DEFAULT_SETUPS.map((s) => ({ userId: demoUser.id, name: s.name, category: s.category, description: s.description, isDefault: true })))
    .returning();

  const setupByName = new Map(setupRows.map((s) => [s.name, s]));
  const silverBulletSetup = setupByName.get("Silver Bullet");
  const orderBlockSetup = setupByName.get("Order Block (بلاک سفارش)");

  const totalTrades = 70;
  const now = new Date();
  const tradesToInsert: (typeof trades.$inferInsert)[] = [];

  for (let i = 0; i < totalTrades; i++) {
    const daysAgo = Math.floor(rand(0, 120));
    const entryDate = new Date(now);
    entryDate.setDate(entryDate.getDate() - daysAgo);
    // avoid Saturday/Sunday (weekday 6,0) to mimic forex market days a bit
    if (entryDate.getDay() === 5) entryDate.setDate(entryDate.getDate() - 1);
    if (entryDate.getDay() === 6) entryDate.setDate(entryDate.getDate() - 2);

    const market = pick(["فارکس", "طلا و فلزات", "شاخص‌ها", "کریپتوکارنسی"] as const);
    const symbol = pick(SYMBOLS_BY_MARKET[market]);
    const direction = pick(["buy", "sell"] as const);
    const setup = pick(setupRows);
    const session = pick(["سشن آسیا", "سشن لندن", "سشن نیویورک", "همپوشانی لندن-نیویورک"] as const);
    const killzone = pick(KILLZONES_LIST);
    const emotionBefore = weighted([
      { value: "آرام و مطمئن", weight: 45 },
      { value: "پراعتماد بیش‌ازحد", weight: 10 },
      { value: "مضطرب / نگران", weight: 12 },
      { value: "بی‌حوصله / خسته", weight: 8 },
      { value: "عصبانی / انتقام‌جو (Revenge)", weight: 8 },
      { value: "خنثی", weight: 17 },
    ]);

    const dayOfWeek = WEEKDAYS_FA[entryDate.getDay()];

    // --- inject realistic hidden patterns ---
    let winProbability = 0.5;
    if (silverBulletSetup && setup.id === silverBulletSetup.id && killzone.includes("صبح نیویورک")) winProbability = 0.78;
    if (orderBlockSetup && setup.id === orderBlockSetup.id && killzone.includes("افتتاح لندن")) winProbability = 0.7;
    if (emotionBefore.includes("انتقام")) winProbability = 0.18;
    if (emotionBefore.includes("بی‌حوصله")) winProbability = 0.3;
    if (dayOfWeek === "پنجشنبه") winProbability -= 0.12;
    if (session === "سشن آسیا") winProbability -= 0.1;

    winProbability = Math.min(0.92, Math.max(0.08, winProbability));

    const roll = Math.random();
    let outcome: "win" | "loss" | "breakeven";
    if (roll < 0.05) outcome = "breakeven";
    else outcome = Math.random() < winProbability ? "win" : "loss";

    const mistakesPool: string[] = [];
    if (outcome === "loss") {
      const possible = ["ورود زودهنگام", "جابجایی حدضرر", "حجم بیش از حد", "معامله انتقامی", "نادیده گرفتن پلن معاملاتی", "معامله بر اساس FOMO"];
      const num = Math.random() < 0.55 ? (Math.random() < 0.3 ? 2 : 1) : 0;
      for (let k = 0; k < num; k++) {
        const m = pick(possible);
        if (!mistakesPool.includes(m)) mistakesPool.push(m);
      }
      if (emotionBefore.includes("انتقام") && !mistakesPool.includes("معامله انتقامی")) mistakesPool.push("معامله انتقامی");
    }

    const rMultiple =
      outcome === "win" ? round(rand(0.8, 3.6)) : outcome === "loss" ? round(-rand(0.5, 1.15)) : round(rand(-0.15, 0.15));

    const base = BASE_PRICE[symbol] ?? 100;
    const volatility = base * rand(0.003, 0.012);
    const riskDistance = volatility;
    const entryPrice = base * rand(0.995, 1.005);
    const stopLoss = direction === "buy" ? entryPrice - riskDistance : entryPrice + riskDistance;
    const priceDelta = riskDistance * rMultiple;
    const exitPrice = direction === "buy" ? entryPrice + priceDelta : entryPrice - priceDelta;
    const takeProfit = direction === "buy" ? entryPrice + riskDistance * 2.5 : entryPrice - riskDistance * 2.5;

    const account = pick(accountRows);
    const accountBalance = parseFloat(account.initialBalance as unknown as string);
    const riskPercent = round(rand(0.4, 1.5));
    const riskAmount = round((accountBalance * riskPercent) / 100);
    const pnlAmount = round(riskAmount * rMultiple);
    const pnlPercent = round((pnlAmount / accountBalance) * 100, 3);
    const positionSize = round(rand(0.1, 3), 2);

    const exitDate = new Date(entryDate);
    const entryHour = Math.floor(rand(0, 23));
    const entryMinute = Math.floor(rand(0, 59));
    exitDate.setHours(entryHour + Math.floor(rand(0, 3)));

    tradesToInsert.push({
      userId: demoUser.id,
      accountId: account.id,
      setupId: setup.id,
      market,
      symbol,
      direction,
      status: "closed",
      entryDate: isoDate(entryDate),
      entryTime: `${pad(entryHour)}:${pad(entryMinute)}:00`,
      exitDate: isoDate(exitDate),
      exitTime: `${pad((entryHour + 1) % 24)}:${pad(entryMinute)}:00`,
      dayOfWeek,
      timeframe: pick(["5M", "15M", "30M", "1H", "4H"] as const),
      session,
      killzone,
      htfBias: pick(["صعودی", "نزولی", "خنثی/رنج"] as const),
      marketStructure: pick(["تغییر ساختار بازار (MSS)", "تغییر کاراکتر بازار (CHoCH)", "ادامه روند (Continuation)"] as const),
      liquidity: pick(["برداشت لیکویدیتی خرید (BSL)", "برداشت لیکویدیتی فروش (SSL)", "برداشت هر دو طرف (BSL & SSL)"] as const),
      entryPrice: entryPrice.toFixed(5),
      exitPrice: exitPrice.toFixed(5),
      stopLoss: stopLoss.toFixed(5),
      takeProfit: takeProfit.toFixed(5),
      positionSize: String(positionSize),
      riskAmount: String(riskAmount),
      riskPercent: String(riskPercent),
      pnlAmount: String(pnlAmount),
      pnlPercent: String(pnlPercent),
      rMultiple: String(rMultiple),
      outcome,
      emotionBefore,
      emotionDuring: pick(["آرام و مطمئن", "مضطرب / نگران", "خنثی", "پراعتماد بیش‌ازحد"] as const),
      emotionAfter: outcome === "win" ? pick(["آرام و مطمئن", "خنثی"] as const) : pick(["مضطرب / نگران", "عصبانی / انتقام‌جو (Revenge)", "خنثی"] as const),
      disciplineScore: outcome === "loss" && mistakesPool.length ? Math.ceil(rand(1, 3)) : Math.ceil(rand(3, 5)),
      mistakes: mistakesPool,
      tags: [],
      chartImageUrl: null,
      preTradeAnalysis: pick(PRE_ANALYSIS_SAMPLES),
      lessonLearned: outcome === "win" ? pick(LESSON_WIN_SAMPLES) : outcome === "loss" ? pick(LESSON_LOSS_SAMPLES) : "معامله بدون سود و زیان محسوس بسته شد؛ نکته خاصی برای یادگیری ثبت نشد.",
      notes: "",
    });
  }

  await db.insert(trades).values(tradesToInsert);

  await db.insert(aiSettings).values({
    userId: demoUser.id,
    provider: "local_lmstudio",
    baseUrl: "http://localhost:1234/v1",
    model: "qwen2.5-3b-instruct",
    apiKey: null,
    temperature: "0.30",
  });

  const [conversation] = await db
    .insert(chatConversations)
    .values({ userId: demoUser.id, title: "بررسی عملکرد کلی" })
    .returning();

  await db.insert(chatMessages).values([
    { conversationId: conversation.id, role: "user", content: "بهترین ستاپ من از نظر نرخ برد کدام است؟" },
    {
      conversationId: conversation.id,
      role: "assistant",
      content:
        "برای پاسخ دقیق باید به آمار به‌روز ژورنال شما نگاه کنم. از داشبورد «دستیار هوش مصنوعی» می‌توانید همین سوال را بپرسید تا بر اساس آخرین معاملات ثبت‌شده، تحلیل دقیق و به‌روز دریافت کنید.",
    },
  ]);

  return { seeded: true, userId: demoUser.id };
}

function pad(n: number) {
  return n.toString().padStart(2, "0");
}
function isoDate(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function round(n: number, digits = 2) {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

// helper for external callers to ensure demo user exists (used by dev scripts)
export async function ensureDemoUserExists() {
  const rows = await db.select().from(users).where(eq(users.email, "demo@ictjournal.ir")).limit(1);
  return rows[0] ?? null;
}
