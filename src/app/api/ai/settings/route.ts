import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { aiSettings } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { aiSettingsSchema } from "@/lib/validation";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const session = await requireUser();
    const rows = await db.select().from(aiSettings).where(eq(aiSettings.userId, session.userId)).limit(1);
    if (!rows[0]) {
      const [created] = await db.insert(aiSettings).values({ userId: session.userId }).returning();
      return NextResponse.json({ settings: created });
    }
    return NextResponse.json({ settings: rows[0] });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const parsed = aiSettingsSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "اطلاعات نامعتبر" }, { status: 400 });

    const existing = await db.select().from(aiSettings).where(eq(aiSettings.userId, session.userId)).limit(1);
    const values = {
      provider: parsed.data.provider,
      baseUrl: parsed.data.baseUrl,
      model: parsed.data.model,
      apiKey: parsed.data.apiKey || null,
      temperature: String(parsed.data.temperature ?? 0.3),
      updatedAt: new Date(),
    };

    let row;
    if (existing[0]) {
      [row] = await db.update(aiSettings).set(values).where(eq(aiSettings.userId, session.userId)).returning();
    } else {
      [row] = await db.insert(aiSettings).values({ userId: session.userId, ...values }).returning();
    }
    return NextResponse.json({ settings: row });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
