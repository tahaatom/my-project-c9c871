import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, setups, aiSettings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, createSessionToken, setSessionCookie } from "@/lib/auth";
import { registerSchema } from "@/lib/validation";
import { DEFAULT_SETUPS } from "@/lib/constants";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || "اطلاعات نامعتبر است" }, { status: 400 });
    }
    const { name, email, password } = parsed.data;

    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing.length > 0) {
      return NextResponse.json({ error: "کاربری با این ایمیل قبلا ثبت‌نام کرده است" }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const [user] = await db.insert(users).values({ name, email, passwordHash }).returning();

    // پیش‌فرض‌ها برای کاربر جدید
    await db.insert(setups).values(
      DEFAULT_SETUPS.map((s) => ({ userId: user.id, name: s.name, category: s.category, description: s.description, isDefault: true }))
    );
    await db.insert(aiSettings).values({ userId: user.id });

    const token = await createSessionToken({ userId: user.id, email: user.email, name: user.name });
    await setSessionCookie(token);

    return NextResponse.json({ ok: true, user: { id: user.id, name: user.name, email: user.email } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "خطای سرور در ثبت‌نام" }, { status: 500 });
  }
}
