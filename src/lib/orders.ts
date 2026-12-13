import "server-only";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { db } from "./db";
import { normalizeIraqiPhone, SOURCES } from "./format";
import { verifyOtp } from "./otp";

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "ناو کورتە").max(80),
  phone: z.string().trim().min(8).max(20),
  city: z.string().trim().min(2).max(60),
  address: z.string().trim().min(3, "ناونیشان بنووسە").max(200),
  note: z.string().trim().max(300).optional().or(z.literal("")),
  gender: z.enum(["female", "male", ""]).optional(),
  source: z.enum([...SOURCES, ""]).optional(),
  otp: z.string().trim().regex(/^\d{6}$/, "کۆدی ٦ ژمارەیی بنووسە"),
  items: z
    .array(z.object({ variantId: z.string().min(1).max(40), qty: z.number().int().min(1).max(10) }))
    .min(1, "سەبەتەکە بەتاڵە")
    .max(30),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

class OrderError extends Error {}

function newOrderCode() {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O/1/I confusion
  const bytes = randomBytes(6);
  return "KL-" + Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

/**
 * Creates an order atomically. Prices, delivery fee and stock are taken from the DB —
 * never from the client. Stock is decremented with a conditional update so two customers
 * can never buy the last item at the same time.
 */
export async function createOrder(raw: unknown) {
  const parsed = checkoutSchema.safeParse(raw);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message ?? "زانیاری هەڵەیە" };
  const input = parsed.data;

  const phone = normalizeIraqiPhone(input.phone);
  if (!phone) return { ok: false as const, error: "ژمارە مۆبایل دروست نییە (نموونە: 0770 123 4567)" };

  const city = await db.city.findFirst({ where: { name: input.city, active: true } });
  if (!city) return { ok: false as const, error: "شار هەڵبژێرە" };

  const otp = await verifyOtp(phone, input.otp);
  if (!otp.ok) return { ok: false as const, error: otp.error! };

  // merge duplicate lines
  const qtyByVariant = new Map<string, number>();
  for (const it of input.items) qtyByVariant.set(it.variantId, (qtyByVariant.get(it.variantId) ?? 0) + it.qty);

  try {
    const order = await db.$transaction(async (tx) => {
      const variants = await tx.variant.findMany({
        where: { id: { in: [...qtyByVariant.keys()] }, product: { isActive: true } },
        include: { product: true },
      });
      if (variants.length !== qtyByVariant.size) throw new OrderError("هەندێک لە کاڵاکان چیتر بەردەست نین، تکایە سەبەتەکەت نوێ بکەرەوە.");

      let subtotal = 0;
      const code = newOrderCode();
      for (const v of variants) {
        const qty = qtyByVariant.get(v.id)!;
        const res = await tx.variant.updateMany({ where: { id: v.id, stock: { gte: qty } }, data: { stock: { decrement: qty } } });
        if (res.count === 0)
          throw new OrderError(`ببورە، "${v.product.name}" (${v.colorName} / ${v.size}) تەنها ${v.stock} دانەی ماوە.`);
        await tx.stockMovement.create({ data: { variantId: v.id, delta: -qty, reason: "SALE", ref: code } });
        subtotal += v.product.price * qty;
      }

      return tx.order.create({
        data: {
          code,
          customerName: input.customerName,
          phone,
          city: city.name,
          address: input.address,
          note: input.note || null,
          gender: input.gender || null,
          source: input.source || null,
          subtotal,
          deliveryFee: city.deliveryFee,
          total: subtotal + city.deliveryFee,
          items: {
            create: variants.map((v) => ({
              variantId: v.id,
              productName: v.product.name,
              colorName: v.colorName,
              size: v.size,
              barcode: v.barcode,
              unitPrice: v.product.price,
              unitCost: v.product.avgCost,
              qty: qtyByVariant.get(v.id)!,
            })),
          },
        },
      });
    });
    return { ok: true as const, code: order.code };
  } catch (e) {
    if (e instanceof OrderError) return { ok: false as const, error: e.message };
    console.error("[order] failed", e);
    return { ok: false as const, error: "هەڵەیەک ڕوویدا، تکایە دووبارە هەوڵ بدەرەوە." };
  }
}
