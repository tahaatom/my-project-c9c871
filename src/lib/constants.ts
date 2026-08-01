// مجموعه گزینه‌های آماده برای فیلدهای انتخابی برنامه — بر اساس متدولوژی ICT (مایکل هادلستون)

export const MARKETS = ["فارکس", "طلا و فلزات", "شاخص‌ها", "کریپتوکارنسی", "سهام", "کالا"] as const;

export const SYMBOLS_BY_MARKET: Record<string, string[]> = {
  "فارکس": ["EURUSD", "GBPUSD", "USDJPY", "USDCHF", "AUDUSD", "NZDUSD", "USDCAD", "EURJPY", "GBPJPY"],
  "طلا و فلزات": ["XAUUSD", "XAGUSD", "XPTUSD"],
  "شاخص‌ها": ["US30", "NAS100", "SPX500", "GER40", "UK100", "JPN225"],
  "کریپتوکارنسی": ["BTCUSD", "ETHUSD", "SOLUSD", "BNBUSD", "XRPUSD"],
  "سهام": ["AAPL", "TSLA", "MSFT", "AMZN", "GOOGL", "NVDA"],
  "کالا": ["USOIL", "UKOIL", "NATGAS"],
};

export const DIRECTIONS = [
  { value: "buy", label: "خرید (Long)" },
  { value: "sell", label: "فروش (Short)" },
] as const;

export const TRADE_STATUS = [
  { value: "closed", label: "بسته‌شده" },
  { value: "open", label: "باز (در حال اجرا)" },
] as const;

export const OUTCOMES = [
  { value: "win", label: "سود (Win)" },
  { value: "loss", label: "ضرر (Loss)" },
  { value: "breakeven", label: "سربه‌سر (Breakeven)" },
] as const;

export const TIMEFRAMES = ["1M", "5M", "15M", "30M", "1H", "4H", "1D", "1W"] as const;

export const SESSIONS = [
  "سشن آسیا",
  "سشن لندن",
  "سشن نیویورک",
  "همپوشانی لندن-نیویورک",
  "خارج از سشن اصلی",
] as const;

export const KILLZONES = [
  "کیل‌زون آسیا (Asian KZ)",
  "کیل‌زون افتتاح لندن (London Open KZ)",
  "کیل‌زون صبح نیویورک (NY AM KZ)",
  "لانچ نیویورک (NY Lunch)",
  "کیل‌زون بعدازظهر نیویورک (NY PM KZ)",
  "کیل‌زون بسته‌شدن لندن (London Close KZ)",
  "سیلور بولت (Silver Bullet 10-11 NY)",
  "خارج از کیل‌زون",
] as const;

export const HTF_BIAS = ["صعودی", "نزولی", "خنثی/رنج"] as const;

export const MARKET_STRUCTURE = [
  "تغییر ساختار بازار (MSS)",
  "تغییر کاراکتر بازار (CHoCH)",
  "ادامه روند (Continuation)",
  "بدون تغییر ساختار",
] as const;

export const LIQUIDITY = [
  "برداشت لیکویدیتی خرید (BSL)",
  "برداشت لیکویدیتی فروش (SSL)",
  "برداشت هر دو طرف (BSL & SSL)",
  "بدون برداشت لیکویدیتی",
] as const;

export const EMOTIONS = [
  "آرام و مطمئن",
  "پراعتماد بیش‌ازحد",
  "مضطرب / نگران",
  "ترسیده",
  "بی‌حوصله / خسته",
  "تحت فشار زمانی",
  "عصبانی / انتقام‌جو (Revenge)",
  "خنثی",
] as const;

export const DISCIPLINE_SCORES = [
  { value: 5, label: "۵ - پایبندی کامل به پلن معاملاتی" },
  { value: 4, label: "۴ - پایبندی خوب با انحراف جزئی" },
  { value: 3, label: "۳ - انحراف متوسط از پلن" },
  { value: 2, label: "۲ - انحراف زیاد از پلن" },
  { value: 1, label: "۱ - نقض کامل پلن معاملاتی" },
] as const;

export const MISTAKES = [
  "ورود زودهنگام",
  "ورود دیرهنگام",
  "جابجایی حدضرر",
  "حجم بیش از حد",
  "معامله انتقامی",
  "نادیده گرفتن پلن معاملاتی",
  "معامله بر اساس FOMO",
  "عدم رعایت نسبت ریسک به ریوارد",
  "معامله در زمان اخبار مهم",
  "بدون تحلیل چند تایم‌فریم",
  "خروج زودهنگام از سود",
  "عدم ثبت استاپ‌لاس",
] as const;

export const ACCOUNT_TYPES = [
  { value: "real", label: "حساب ریل" },
  { value: "demo", label: "حساب دمو" },
  { value: "prop_challenge", label: "چالش پراپ‌فرم" },
  { value: "prop_funded", label: "پراپ‌فرم فاندد" },
] as const;

export const CURRENCIES = ["USD", "EUR", "GBP", "IRT"] as const;

export const SETUP_CATEGORIES = [
  "مدل ورود",
  "لیکویدیتی",
  "ساختار بازار",
  "زمان و کیل‌زون",
  "الگوی ترکیبی",
  "عمومی",
] as const;

export const DEFAULT_SETUPS: { name: string; category: string; description: string }[] = [
  { name: "Order Block (بلاک سفارش)", category: "مدل ورود", description: "آخرین کندل مخالف قبل از حرکت قوی که نشان‌دهنده ورود سفارش‌های نهادی است." },
  { name: "Fair Value Gap (شکاف ارزش منصفانه)", category: "مدل ورود", description: "ناحیه عدم تعادل قیمتی بین سه کندل که انتظار می‌رود قیمت برای پر کردن آن بازگردد." },
  { name: "Breaker Block (بلاک شکست)", category: "مدل ورود", description: "بلاک سفارشی که شکسته شده و نقش حمایت/مقاومت آن معکوس شده است." },
  { name: "Liquidity Sweep (برداشت لیکویدیتی)", category: "لیکویدیتی", description: "شکار استاپ‌ها در بالای سقف یا پایین کف قبل از حرکت اصلی بازار." },
  { name: "Judas Swing (نوسان یهودا)", category: "زمان و کیل‌زون", description: "حرکت فریب‌دهنده در ابتدای سشن لندن یا نیویورک قبل از حرکت واقعی روزانه." },
  { name: "Optimal Trade Entry - OTE", category: "مدل ورود", description: "ورود در ناحیه فیبوناچی ۶۲ تا ۷۹ درصد اصلاح یک لگ ایمپالسیو." },
  { name: "Market Structure Shift - MSS", category: "ساختار بازار", description: "شکست ساختار داخلی که نشانه تغییر جهت کوتاه‌مدت روند است." },
  { name: "Change of Character - CHoCH", category: "ساختار بازار", description: "اولین نشانه تغییر روند با شکست یک سقف/کف کلیدی مخالف روند غالب." },
  { name: "Silver Bullet", category: "زمان و کیل‌زون", description: "استراتژی ورود در بازه ساعت ۱۰ تا ۱۱ نیویورک بر پایه FVG." },
  { name: "Turtle Soup", category: "لیکویدیتی", description: "فیک بریک‌اوت روی سقف/کف قبلی و بازگشت سریع قیمت." },
  { name: "Power of Three - PO3", category: "الگوی ترکیبی", description: "مدل تجمع، دستکاری (Judas) و توزیع در طول یک روز معاملاتی." },
  { name: "Unicorn Model", category: "الگوی ترکیبی", description: "ترکیب Breaker Block و Fair Value Gap هم‌پوشان برای ورود دقیق." },
  { name: "SMT Divergence", category: "ساختار بازار", description: "واگرایی بین دو دارایی هم‌بسته که یکی سقف/کف جدید می‌زند و دیگری نه." },
  { name: "Balanced Price Range - BPR", category: "مدل ورود", description: "همپوشانی دو Fair Value Gap مخالف که ناحیه تعادلی ایجاد می‌کند." },
  { name: "Kill Zone Reversal", category: "زمان و کیل‌زون", description: "بازگشت قیمتی در یکی از کیل‌زون‌های اصلی معاملاتی روز." },
];

export const WEEKDAYS_FA: Record<number, string> = {
  0: "یکشنبه",
  1: "دوشنبه",
  2: "سه‌شنبه",
  3: "چهارشنبه",
  4: "پنجشنبه",
  5: "جمعه",
  6: "شنبه",
};

export const AI_PROVIDERS = [
  { value: "local_lmstudio", label: "محلی — LM Studio", kind: "local" },
  { value: "local_ollama", label: "محلی — Ollama", kind: "local" },
  { value: "cloud_groq", label: "ابری — Groq (رایگان)", kind: "cloud" },
  { value: "cloud_openrouter", label: "ابری — OpenRouter (رایگان)", kind: "cloud" },
  { value: "custom", label: "سفارشی (سازگار با OpenAI)", kind: "custom" },
] as const;

export const RECOMMENDED_LOCAL_MODELS = [
  { name: "qwen2.5:3b-instruct", note: "سبک، سریع و پشتیبانی خوب از فارسی — بهترین انتخاب اولیه" },
  { name: "qwen2.5:7b-instruct", note: "دقت بالاتر برای تحلیل عمیق‌تر، نیاز به رم/GPU بیشتر" },
  { name: "gemma2:2b", note: "بسیار سبک برای سیستم‌های ضعیف‌تر" },
  { name: "llama3.2:3b-instruct", note: "جایگزین سبک با کیفیت مناسب" },
  { name: "phi3.5:3.8b-mini-instruct", note: "مناسب برای استدلال ساختاریافته با منابع کم" },
];
