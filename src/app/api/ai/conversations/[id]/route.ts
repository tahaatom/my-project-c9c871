import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { chatConversations, chatMessages } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { and, eq, asc } from "drizzle-orm";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const session = await requireUser();
    const { id } = await params;
    const convo = await db
      .select()
      .from(chatConversations)
      .where(and(eq(chatConversations.id, Number(id)), eq(chatConversations.userId, session.userId)))
      .limit(1);
    if (!convo[0]) return NextResponse.json({ error: "گفتگو یافت نشد" }, { status: 404 });

    const messages = await db
      .select()
      .from(chatMessages)
      .where(eq(chatMessages.conversationId, Number(id)))
      .orderBy(asc(chatMessages.createdAt));

    return NextResponse.json({ conversation: convo[0], messages });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const session = await requireUser();
    const { id } = await params;
    const [row] = await db
      .delete(chatConversations)
      .where(and(eq(chatConversations.id, Number(id)), eq(chatConversations.userId, session.userId)))
      .returning();
    if (!row) return NextResponse.json({ error: "گفتگو یافت نشد" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
