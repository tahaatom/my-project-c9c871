import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { setups } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { setupSchema } from "@/lib/validation";
import { eq, asc } from "drizzle-orm";

export async function GET() {
  try {
    const session = await requireUser();
    const rows = await db.select().from(setups).where(eq(setups.userId, session.userId)).orderBy(asc(setups.category), asc(setups.name));
    return NextResponse.json({ setups: rows });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireUser();
    const body = await req.json();
    const parsed = setupSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "اطلاعات نامعتبر" }, { status: 400 });
    const [row] = await db
      .insert(setups)
      .values({ userId: session.userId, name: parsed.data.name, category: parsed.data.category, description: parsed.data.description || null })
      .returning();
    return NextResponse.json({ setup: row });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
