// اتصال به مدل‌های هوش مصنوعی — محلی (LM Studio / Ollama) یا ابری رایگان (Groq / OpenRouter)

export type ChatRole = "system" | "user" | "assistant";
export type ChatMsg = { role: ChatRole; content: string };

export type AiProviderConfig = {
  provider: string;
  baseUrl: string;
  model: string;
  apiKey?: string | null;
  temperature?: number;
};

export type AiResult = { content: string } | { error: string };

const TIMEOUT_MS = 45_000;

async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs = TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

// OpenAI-compatible chat completions (LM Studio, Groq, OpenRouter, custom)
async function callOpenAiCompatible(
  baseUrl: string,
  apiKey: string | null | undefined,
  model: string,
  messages: ChatMsg[],
  temperature: number
): Promise<AiResult> {
  try {
    const url = `${baseUrl.replace(/\/$/, "")}/chat/completions`;
    const res = await fetchWithTimeout(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      body: JSON.stringify({
        model,
        messages,
        temperature,
        stream: false,
      }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return { error: `خطای سرویس (${res.status}): ${text.slice(0, 300) || res.statusText}` };
    }
    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) return { error: "پاسخی از مدل دریافت نشد." };
    return { content };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "خطای ناشناخته";
    if (message.includes("abort")) {
      return { error: "زمان پاسخ‌گویی مدل به پایان رسید (Timeout). مدل سبک‌تری را امتحان کنید." };
    }
    return { error: `عدم اتصال به سرویس هوش مصنوعی: ${message}` };
  }
}

// Ollama native API
async function callOllama(baseUrl: string, model: string, messages: ChatMsg[], temperature: number): Promise<AiResult> {
  try {
    const url = `${baseUrl.replace(/\/$/, "")}/api/chat`;
    const res = await fetchWithTimeout(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        messages,
        stream: false,
        options: { temperature },
      }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return { error: `خطای Ollama (${res.status}): ${text.slice(0, 300) || res.statusText}` };
    }
    const data = await res.json();
    const content = data?.message?.content;
    if (!content) return { error: "پاسخی از مدل Ollama دریافت نشد." };
    return { content };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "خطای ناشناخته";
    if (message.includes("abort")) {
      return { error: "زمان پاسخ‌گویی مدل به پایان رسید (Timeout). مطمئن شوید Ollama در حال اجراست." };
    }
    return { error: `عدم اتصال به Ollama: ${message}. مطمئن شوید برنامه Ollama روی سیستم شما اجراست.` };
  }
}

export async function generateChatCompletion(config: AiProviderConfig, messages: ChatMsg[]): Promise<AiResult> {
  const temperature = config.temperature ?? 0.3;
  switch (config.provider) {
    case "local_lmstudio":
      return callOpenAiCompatible(config.baseUrl || "http://localhost:1234/v1", config.apiKey || "lm-studio", config.model, messages, temperature);
    case "local_ollama":
      return callOllama(config.baseUrl || "http://localhost:11434", config.model, messages, temperature);
    case "cloud_groq":
      return callOpenAiCompatible(
        "https://api.groq.com/openai/v1",
        config.apiKey || process.env.GROQ_API_KEY,
        config.model || "llama-3.1-8b-instant",
        messages,
        temperature
      );
    case "cloud_openrouter":
      return callOpenAiCompatible(
        "https://openrouter.ai/api/v1",
        config.apiKey || process.env.OPENROUTER_API_KEY,
        config.model || "meta-llama/llama-3.2-3b-instruct:free",
        messages,
        temperature
      );
    case "custom":
      return callOpenAiCompatible(config.baseUrl, config.apiKey, config.model, messages, temperature);
    default:
      return { error: "ارائه‌دهنده هوش مصنوعی نامعتبر است." };
  }
}

export async function testConnection(config: AiProviderConfig): Promise<AiResult> {
  return generateChatCompletion(config, [
    { role: "system", content: "You are a connection test." },
    { role: "user", content: "فقط بنویس: اتصال برقرار است." },
  ]);
}
