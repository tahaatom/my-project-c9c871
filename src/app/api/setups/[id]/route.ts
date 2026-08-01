import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { setups } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { setupSchema } from "@/lib/validation";
import { and, eq } from "drizzle-orm";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const session = await requireUser();
    const { id } = await params;
    const body = await req.json();
    const parsed = setupSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "اطلاعات نامعتبر" }, { status: 400 });
    const [row] = await db
      .update(setups)
      .set({ name: parsed.data.name, category: parsed.data.category, description: parsed.data.description || null })
      .where(and(eq(setups.id, Number(id)), eq(setups.userId, session.userId)))
      .returning();
    if (!row) return NextResponse.json({ error: "ستاپ یافت نشد" }, { status: 404 });
    return NextResponse.json({ setup: row });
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
      .delete(setups)
      .where(and(eq(setups.id, Number(id)), eq(setups.userId, session.userId)))
      .returning();
    if (!row) return NextResponse.json({ error: "ستاپ یافت نشد" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور در حذف — احتمالا معاملاتی به این ستاپ متصل هستند" }, { status: 500 });
  }
}
