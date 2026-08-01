import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { aiSettings, chatConversations, chatMessages } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { chatMessageSchema } from "@/lib/validation";
import { eq, asc } from "drizzle-orm";
import { getUserTradesWithSetup } from "@/lib/data/trades";
import { buildSystemMessage } from "@/lib/ai/context";
import { generateChatCompletion, type ChatMsg } from "@/lib/ai/providers";

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const parsed = chatMessageSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "پیام نامعتبر" }, { status: 400 });

    let conversationId = parsed.data.conversationId ?? null;
    if (!conversationId) {
      const title = parsed.data.message.slice(0, 45) || "گفتگوی جدید";
      const [convo] = await db.insert(chatConversations).values({ userId: session.userId, title }).returning();
      conversationId = convo.id;
    } else {
      const existing = await db
        .select()
        .from(chatConversations)
        .where(eq(chatConversations.id, conversationId))
        .limit(1);
      if (!existing[0] || existing[0].userId !== session.userId) {
        return NextResponse.json({ error: "گفتگو یافت نشد" }, { status: 404 });
      }
    }

    await db.insert(chatMessages).values({ conversationId, role: "user", content: parsed.data.message });

    const settingsRows = await db.select().from(aiSettings).where(eq(aiSettings.userId, session.userId)).limit(1);
    const settings = settingsRows[0] ?? {
      provider: "local_lmstudio",
      baseUrl: "http://localhost:1234/v1",
      model: "qwen2.5-3b-instruct",
      apiKey: null,
      temperature: "0.3",
    };

    const tradesList = await getUserTradesWithSetup(session.userId);
    const systemMessage = buildSystemMessage(tradesList);

    const history = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.conversationId, conversationId))
      .orderBy(asc(chatMessages.createdAt));

    const recentHistory = history.slice(-10);
    const messages: ChatMsg[] = [
      { role: "system", content: systemMessage },
      ...recentHistory.map((m) => ({ role: m.role as ChatMsg["role"], content: m.content })),
    ];

    const result = await generateChatCompletion(
      {
        provider: settings.provider,
        baseUrl: settings.baseUrl,
        model: settings.model,
        apiKey: settings.apiKey,
        temperature: parseFloat(String(settings.temperature ?? "0.3")),
      },
      messages
    );

    if ("error" in result) {
      await db.insert(chatMessages).values({
        conversationId,
        role: "assistant",
        content: `⚠️ ${result.error}`,
      });
      return NextResponse.json({ conversationId, error: result.error });
    }

    await db.insert(chatMessages).values({ conversationId, role: "assistant", content: result.content });

    return NextResponse.json({ conversationId, reply: result.content });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور در ارتباط با دستیار هوش مصنوعی" }, { status: 500 });
  }
}
