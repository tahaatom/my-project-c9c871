import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "نام باید حداقل ۲ حرف باشد").max(120),
  email: z.string().email("ایمیل معتبر نیست"),
  password: z.string().min(6, "رمز عبور باید حداقل ۶ کاراکتر باشد"),
});

export const loginSchema = z.object({
  email: z.string().email("ایمیل معتبر نیست"),
  password: z.string().min(1, "رمز عبور را وارد کنید"),
});

const optionalNumber = z
  .union([z.number(), z.string(), z.null(), z.undefined()])
  .transform((v) => {
    if (v === null || v === undefined || v === "") return null;
    const n = typeof v === "number" ? v : parseFloat(v);
    return Number.isFinite(n) ? n : null;
  });

export const tradeSchema = z.object({
  accountId: z.union([z.number(), z.null()]).optional(),
  setupId: z.union([z.number(), z.null()]).optional(),
  market: z.string().min(1),
  symbol: z.string().min(1, "نماد را انتخاب کنید"),
  direction: z.enum(["buy", "sell"]),
  status: z.enum(["open", "closed"]),

  entryDate: z.string().min(1, "تاریخ ورود را مشخص کنید"),
  entryTime: z.string().optional().nullable(),
  exitDate: z.string().optional().nullable(),
  exitTime: z.string().optional().nullable(),

  timeframe: z.string().min(1),
  session: z.string().min(1),
  killzone: z.string().optional().nullable(),
  htfBias: z.string().optional().nullable(),
  marketStructure: z.string().optional().nullable(),
  liquidity: z.string().optional().nullable(),

  entryPrice: optionalNumber,
  exitPrice: optionalNumber,
  stopLoss: optionalNumber,
  takeProfit: optionalNumber,
  positionSize: optionalNumber,

  riskAmount: optionalNumber,
  riskPercent: optionalNumber,
  pnlAmount: optionalNumber,
  pnlPercent: optionalNumber,
  rMultiple: optionalNumber,
  outcome: z.enum(["win", "loss", "breakeven"]),

  emotionBefore: z.string().optional().nullable(),
  emotionDuring: z.string().optional().nullable(),
  emotionAfter: z.string().optional().nullable(),
  disciplineScore: z.union([z.number(), z.null()]).optional(),
  mistakes: z.array(z.string()).optional().default([]),
  tags: z.array(z.string()).optional().default([]),

  chartImageUrl: z.string().optional().nullable(),
  preTradeAnalysis: z.string().optional().nullable(),
  lessonLearned: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export type TradeInput = z.infer<typeof tradeSchema>;

export const setupSchema = z.object({
  name: z.string().min(2, "نام ستاپ الزامی است"),
  category: z.string().min(1),
  description: z.string().optional().nullable(),
});

export const accountSchema = z.object({
  name: z.string().min(2, "نام حساب الزامی است"),
  broker: z.string().optional().nullable(),
  accountType: z.string().min(1),
  currency: z.string().min(1),
  initialBalance: optionalNumber,
  isActive: z.boolean().optional().default(true),
});

export const aiSettingsSchema = z.object({
  provider: z.enum(["local_lmstudio", "local_ollama", "cloud_groq", "cloud_openrouter", "custom"]),
  baseUrl: z.string().min(1),
  model: z.string().min(1),
  apiKey: z.string().optional().nullable(),
  temperature: z.number().min(0).max(1).optional(),
});

export const chatMessageSchema = z.object({
  conversationId: z.number().optional().nullable(),
  message: z.string().min(1, "پیام نمی‌تواند خالی باشد"),
});
