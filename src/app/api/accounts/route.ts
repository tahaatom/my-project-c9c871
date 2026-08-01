import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { accounts } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { accountSchema } from "@/lib/validation";
import { eq, asc } from "drizzle-orm";

export async function GET() {
  try {
    const session = await requireUser();
    const rows = await db.select().from(accounts).where(eq(accounts.userId, session.userId)).orderBy(asc(accounts.name));
    return NextResponse.json({ accounts: rows });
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
    const parsed = accountSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "اطلاعات نامعتبر" }, { status: 400 });
    const [row] = await db
      .insert(accounts)
      .values({
        userId: session.userId,
        name: parsed.data.name,
        broker: parsed.data.broker || null,
        accountType: parsed.data.accountType,
        currency: parsed.data.currency,
        initialBalance: parsed.data.initialBalance !== null && parsed.data.initialBalance !== undefined ? String(parsed.data.initialBalance) : "10000",
        isActive: parsed.data.isActive ?? true,
      })
      .returning();
    return NextResponse.json({ account: row });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
