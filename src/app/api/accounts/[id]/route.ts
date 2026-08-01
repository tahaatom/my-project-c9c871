import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { accounts } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { accountSchema } from "@/lib/validation";
import { and, eq } from "drizzle-orm";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const session = await requireUser();
    const { id } = await params;
    const body = await req.json();
    const parsed = accountSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "اطلاعات نامعتبر" }, { status: 400 });
    const [row] = await db
      .update(accounts)
      .set({
        name: parsed.data.name,
        broker: parsed.data.broker || null,
        accountType: parsed.data.accountType,
        currency: parsed.data.currency,
        initialBalance: parsed.data.initialBalance !== null && parsed.data.initialBalance !== undefined ? String(parsed.data.initialBalance) : "10000",
        isActive: parsed.data.isActive ?? true,
      })
      .where(and(eq(accounts.id, Number(id)), eq(accounts.userId, session.userId)))
      .returning();
    if (!row) return NextResponse.json({ error: "حساب یافت نشد" }, { status: 404 });
    return NextResponse.json({ account: row });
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
      .delete(accounts)
      .where(and(eq(accounts.id, Number(id)), eq(accounts.userId, session.userId)))
      .returning();
    if (!row) return NextResponse.json({ error: "حساب یافت نشد" }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور در حذف — احتمالا معاملاتی به این حساب متصل هستند" }, { status: 500 });
  }
}
