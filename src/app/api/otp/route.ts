import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizeIraqiPhone } from "@/lib/format";
import { sendOtp } from "@/lib/otp";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!rateLimit(`otp:${clientIp(req.headers)}`, 8, 15 * 60_000))
    return NextResponse.json({ ok: false, error: "داواکاری زۆرە، دواتر هەوڵ بدەرەوە." }, { status: 429 });

  const body = z.object({ phone: z.string().max(25) }).safeParse(await req.json().catch(() => null));
  const phone = body.success ? normalizeIraqiPhone(body.data.phone) : null;
  if (!phone) return NextResponse.json({ ok: false, error: "ژمارە مۆبایل دروست نییە (نموونە: 0770 123 4567)" }, { status: 400 });

  const res = await sendOtp(phone);
  return NextResponse.json(res, { status: res.ok ? 200 : 429 });
}
