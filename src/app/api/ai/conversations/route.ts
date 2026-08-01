import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { chatConversations } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const session = await requireUser();
    const rows = await db
      .select()
      .from(chatConversations)
      .where(eq(chatConversations.userId, session.userId))
      .orderBy(desc(chatConversations.createdAt));
    return NextResponse.json({ conversations: rows });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json().catch(() => ({}));
    const title = typeof body?.title === "string" && body.title.trim() ? body.title.trim() : "گفتگوی جدید";
    const [row] = await db.insert(chatConversations).values({ userId: session.userId, title }).returning();
    return NextResponse.json({ conversation: row });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
