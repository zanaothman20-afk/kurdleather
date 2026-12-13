import { NextResponse } from "next/server";
import { createOrder } from "@/lib/orders";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!rateLimit(`order:${clientIp(req.headers)}`, 10, 15 * 60_000))
    return NextResponse.json({ ok: false, error: "داواکاری زۆرە، دواتر هەوڵ بدەرەوە." }, { status: 429 });

  const res = await createOrder(await req.json().catch(() => null));
  return NextResponse.json(res, { status: res.ok ? 201 : 400 });
}
