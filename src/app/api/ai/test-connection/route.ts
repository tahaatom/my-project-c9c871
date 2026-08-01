import { NextRequest, NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { testConnection } from "@/lib/ai/providers";
import { aiSettingsSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  try {
    await requireUser();
    const body = await req.json();
    const parsed = aiSettingsSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || "اطلاعات نامعتبر" }, { status: 400 });

    const result = await testConnection({
      provider: parsed.data.provider,
      baseUrl: parsed.data.baseUrl,
      model: parsed.data.model,
      apiKey: parsed.data.apiKey,
      temperature: parsed.data.temperature,
    });

    if ("error" in result) return NextResponse.json({ ok: false, error: result.error }, { status: 200 });
    return NextResponse.json({ ok: true, message: result.content });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") return NextResponse.json({ error: "ابتدا وارد شوید" }, { status: 401 });
    console.error(err);
    return NextResponse.json({ error: "خطای سرور" }, { status: 500 });
  }
}
