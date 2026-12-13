import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { db } from "./db";
import { sendWhatsAppTemplate } from "./whatsapp";

const TTL_MIN = 5;
const MAX_ATTEMPTS = 5;
const RESEND_COOLDOWN_SEC = 60;
const MAX_PER_HOUR = 5;

function hash(phone: string, code: string) {
  const s = process.env.OTP_SECRET;
  if (!s || s.length < 16) throw new Error("OTP_SECRET must be set");
  return createHmac("sha256", s).update(`${phone}:${code}`).digest("hex");
}

export type OtpSendResult = { ok: true } | { ok: false; error: string; retryAfter?: number };

export async function sendOtp(phone: string): Promise<OtpSendResult> {
  const hourAgo = new Date(Date.now() - 3600_000);
  const recent = await db.otpCode.findMany({ where: { phone, createdAt: { gte: hourAgo } }, orderBy: { createdAt: "desc" } });
  if (recent.length >= MAX_PER_HOUR) return { ok: false, error: "زۆر هەوڵت داوە، تکایە دواتر هەوڵ بدەرەوە." };
  if (recent[0]) {
    const since = (Date.now() - recent[0].createdAt.getTime()) / 1000;
    if (since < RESEND_COOLDOWN_SEC)
      return { ok: false, error: "تکایە کەمێک چاوەڕێ بکە پێش ناردنەوەی کۆد.", retryAfter: Math.ceil(RESEND_COOLDOWN_SEC - since) };
  }

  const code = String(randomInt(100000, 1000000)); // 6 digits, crypto-secure
  await db.otpCode.create({ data: { phone, codeHash: hash(phone, code), expiresAt: new Date(Date.now() + TTL_MIN * 60_000) } });

  const provider = process.env.OTP_PROVIDER ?? "console";
  if (provider === "whatsapp") {
    const ok = await sendWhatsAppTemplate(phone, process.env.WHATSAPP_OTP_TEMPLATE ?? "otp_code", [code], { otpButton: code });
    if (!ok) return { ok: false, error: "ناردنی کۆد سەرکەوتوو نەبوو، دواتر هەوڵ بدەرەوە." };
  } else {
    if (process.env.NODE_ENV === "production") console.warn("[OTP] OTP_PROVIDER=console in production — configure WhatsApp!");
    console.log(`[OTP] ${phone} → ${code}`);
  }
  return { ok: true };
}

/** Verifies & consumes the latest OTP for this phone. Call inside the order flow. */
export async function verifyOtp(phone: string, code: string): Promise<{ ok: boolean; error?: string }> {
  const otp = await db.otpCode.findFirst({
    where: { phone, consumedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!otp) return { ok: false, error: "کۆدەکە بەسەرچووە، تکایە کۆدێکی نوێ داوا بکە." };
  if (otp.attempts >= MAX_ATTEMPTS) return { ok: false, error: "هەوڵەکان زۆر بوون، کۆدێکی نوێ داوا بکە." };

  const a = Buffer.from(otp.codeHash, "hex");
  const b = Buffer.from(hash(phone, code), "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    await db.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
    return { ok: false, error: "کۆدی پشتڕاستکردنەوە هەڵەیە." };
  }
  await db.otpCode.update({ where: { id: otp.id }, data: { consumedAt: new Date() } });
  return { ok: true };
}
