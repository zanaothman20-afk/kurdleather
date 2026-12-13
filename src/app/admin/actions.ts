"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { randomBytes } from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { login, logout, requireAdmin, requireStaff } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { sendWhatsAppTemplate } from "@/lib/whatsapp";

export async function loginAction(_prev: { error?: string }, fd: FormData) {
  const h = await headers();
  if (!rateLimit(`login:${clientIp(h)}`, 10, 15 * 60_000)) {
    return { error: "هەوڵی زۆرت داوە، تکایە ١٥ خولەک چاوەڕێ بکە." };
  }
  const email = String(fd.get("email") ?? "").trim();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "ئیمەیڵ و وشەی نهێنی بنووسە." };
  const ok = await login(email, password);
  if (!ok) return { error: "ئیمەیڵ یان وشەی نهێنی هەڵەیە." };
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}

/** Scans a barcode against a PACKING order (supports USB barcode scanners and button clicks). */
export async function scanBarcodeAction(orderId: string, barcode: string) {
  await requireStaff();
  const code = barcode.trim();
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order || order.status !== "PACKING") return { ok: false, error: "داواکاری لە قۆناغی پێچانەوەدا نییە." };

  const item = order.items.find((i) => i.barcode === code && i.scannedQty < i.qty);
  if (!item) return { ok: false, error: `بارکۆدی (${code}) لەم داواکارییەدا نییە یان پێشتر سکان کراوە!` };

  await db.orderItem.update({ where: { id: item.id }, data: { scannedQty: { increment: 1 } } });
  revalidatePath("/admin");
  return { ok: true, message: `${item.productName} (${item.colorName} / ${item.size}) سکان کرا ✓` };
}

export async function dispatchOrderAction(orderId: string, courierId: string, trackingNo: string) {
  await requireStaff();
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order || order.status !== "PACKING") return { ok: false, error: "داواکاری گونجاو نییە." };
  if (!order.items.every((i) => i.scannedQty >= i.qty)) return { ok: false, error: "سەرەتا هەموو کاڵاکان بە بارکۆد سکان بکە." };

  const courier = await db.courier.findUnique({ where: { id: courierId } });
  if (!courier) return { ok: false, error: "کۆمپانیای گەیاندن هەڵبژێرە." };

  await db.order.update({
    where: { id: orderId },
    data: { status: "SHIPPED", courierId, trackingNo: trackingNo.trim() || null, shippedAt: new Date() },
  });

  if (process.env.WHATSAPP_SHIPPED_TEMPLATE) {
    await sendWhatsAppTemplate(order.phone, process.env.WHATSAPP_SHIPPED_TEMPLATE, [order.code, courier.name]);
  }
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  return { ok: true };
}

export async function updateOrderStatusAction(orderId: string, nextStatus: "DELIVERED" | "CANCELLED" | "RETURNED") {
  const staff = await requireStaff();
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) return { ok: false, error: "داواکاری نەدۆزرایەوە." };

  if (nextStatus === "DELIVERED") {
    if (order.status !== "SHIPPED") return { ok: false, error: "تەنها داواکاری نێردراو دەکرێت ببێتە گەیەندراو." };
    await db.order.update({ where: { id: orderId }, data: { status: "DELIVERED", deliveredAt: new Date() } });
  } else {
    if (order.status === "CANCELLED" || order.status === "RETURNED") return { ok: false, error: "پێشتر داخراوە." };
    const reason = nextStatus === "CANCELLED" ? "CANCEL" : "RETURN";
    await db.$transaction(async (tx) => {
      await tx.order.update({ where: { id: orderId }, data: { status: nextStatus, cancelledAt: new Date() } });
      for (const it of order.items) {
        await tx.variant.update({ where: { id: it.variantId }, data: { stock: { increment: it.qty } } });
        await tx.stockMovement.create({
          data: { variantId: it.variantId, delta: it.qty, reason, ref: order.code, userEmail: staff.email },
        });
      }
    });
  }
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath("/admin/products");
  revalidatePath("/");
  return { ok: true };
}

const variantSchema = z.object({
  id: z.string().optional(),
  colorName: z.string().trim().min(1),
  colorHex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  size: z.string().trim().min(1),
  barcode: z.string().trim().min(4).max(40).optional(),
  stock: z.number().int().min(0),
});

const productSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2),
  nameAr: z.string().trim().optional().nullable(),
  nameEn: z.string().trim().optional().nullable(),
  brand: z.string().trim().min(1),
  categoryId: z.string().min(1),
  material: z.enum(["natural", "nubuck", "vegan"]),
  materialLabel: z.string().trim().min(2),
  description: z.string().trim().min(5),
  descriptionAr: z.string().trim().optional().nullable(),
  descriptionEn: z.string().trim().optional().nullable(),
  careTips: z.string().trim().default(""),
  dimensions: z.string().trim().default(""),
  warranty: z.string().trim().default(""),
  price: z.number().int().min(500),
  compareAtPrice: z.number().int().nullable(),
  avgCost: z.number().int().min(0).default(0),
  videoUrl: z.string().trim().nullable(),
  isActive: z.boolean().default(true),
  images: z.array(z.string().min(1)).min(1),
  variants: z.array(variantSchema).min(1),
});

function genBarcode() {
  return "2" + String(Date.now()).slice(-7) + String(randomBytes(2).readUInt16BE(0) % 10000).padStart(4, "0");
}

export async function saveProductAction(raw: unknown) {
  const staff = await requireStaff();
  const parsed = productSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "زانیاری هەڵەیە" };
  const d = parsed.data;
  const compareAt = d.compareAtPrice && d.compareAtPrice > d.price ? d.compareAtPrice : null;

  try {
    if (d.id) {
      const existing = await db.product.findUnique({ where: { id: d.id }, include: { variants: true } });
      if (!existing) return { ok: false, error: "کاڵا نەدۆزرایەوە" };

      await db.$transaction(async (tx) => {
        await tx.product.update({
          where: { id: d.id },
          data: {
            name: d.name, nameAr: d.nameAr || null, nameEn: d.nameEn || null,
            brand: d.brand, categoryId: d.categoryId, material: d.material,
            materialLabel: d.materialLabel,
            description: d.description, descriptionAr: d.descriptionAr || null, descriptionEn: d.descriptionEn || null,
            careTips: d.careTips, dimensions: d.dimensions, warranty: d.warranty,
            price: d.price, compareAtPrice: compareAt, avgCost: d.avgCost, videoUrl: d.videoUrl || null, isActive: d.isActive,
          },
        });
        await tx.productImage.deleteMany({ where: { productId: d.id } });
        await tx.productImage.createMany({ data: d.images.map((url, sort) => ({ productId: d.id!, url, sort })) });

        for (const v of d.variants) {
          if (v.id) {
            const old = existing.variants.find((x) => x.id === v.id);
            await tx.variant.update({
              where: { id: v.id },
              data: { colorName: v.colorName, colorHex: v.colorHex, size: v.size, barcode: v.barcode || old?.barcode || genBarcode(), stock: v.stock },
            });
            if (old && old.stock !== v.stock) {
              await tx.stockMovement.create({
                data: { variantId: v.id, delta: v.stock - old.stock, reason: "ADJUSTMENT", note: "دەستکاری لە پانێڵ", userEmail: staff.email },
              });
            }
          } else {
            const created = await tx.variant.create({
              data: { productId: d.id!, colorName: v.colorName, colorHex: v.colorHex, size: v.size, barcode: v.barcode || genBarcode(), stock: v.stock },
            });
            if (v.stock > 0) {
              await tx.stockMovement.create({ data: { variantId: created.id, delta: v.stock, reason: "ADJUSTMENT", note: "زیادکردنی جۆری نوێ", userEmail: staff.email } });
            }
          }
        }
      });
    } else {
      let slug = slugify(d.nameEn || d.name);
      if (await db.product.findUnique({ where: { slug } })) slug = `${slug}-${randomBytes(2).toString("hex")}`;
      await db.product.create({
        data: {
          slug, name: d.name, nameAr: d.nameAr || null, nameEn: d.nameEn || null,
          brand: d.brand, categoryId: d.categoryId, material: d.material,
          materialLabel: d.materialLabel,
          description: d.description, descriptionAr: d.descriptionAr || null, descriptionEn: d.descriptionEn || null,
          careTips: d.careTips, dimensions: d.dimensions, warranty: d.warranty,
          price: d.price, compareAtPrice: compareAt, avgCost: d.avgCost, videoUrl: d.videoUrl || null, isActive: d.isActive,
          images: { create: d.images.map((url, sort) => ({ url, sort })) },
          variants: {
            create: d.variants.map((v) => ({
              colorName: v.colorName, colorHex: v.colorHex, size: v.size, barcode: v.barcode || genBarcode(), stock: v.stock,
            })),
          },
        },
      });
    }
    revalidatePath("/");
    revalidatePath("/admin/products");
    return { ok: true };
  } catch (e) {
    console.error("[product] save error", e);
    return { ok: false, error: "پاشەکەوتکردن سەرکەوتوو نەبوو (دڵنیابە بارکۆد و ڕەنگ/قەبارە دووبارە نین)." };
  }
}

export async function toggleProductActiveAction(productId: string, isActive: boolean) {
  await requireStaff();
  await db.product.update({ where: { id: productId }, data: { isActive } });
  revalidatePath("/");
  revalidatePath("/admin/products");
  return { ok: true };
}

export async function adjustVariantStockAction(variantId: string, delta: number, note = "نوێکردنەوەی خێرا") {
  const staff = await requireStaff();
  if (!Number.isInteger(delta) || delta === 0) return { ok: false, error: "ژمارە هەڵەیە" };
  const v = await db.variant.findUnique({ where: { id: variantId } });
  if (!v || v.stock + delta < 0) return { ok: false, error: "کۆگا ناکرێت لە سفر کەمتر بێت" };
  await db.$transaction([
    db.variant.update({ where: { id: variantId }, data: { stock: { increment: delta } } }),
    db.stockMovement.create({ data: { variantId, delta, reason: "ADJUSTMENT", note, userEmail: staff.email } }),
  ]);
  revalidatePath("/");
  revalidatePath("/admin/products");
  return { ok: true };
}

export async function applyDiscountAction(productId: string, pct: number) {
  await requireStaff();
  if (!Number.isInteger(pct) || pct < 1 || pct > 85) return { ok: false, error: "ڕێژە دەبێت لە نێوان ١ تا ٨٥ بێت." };
  const p = await db.product.findUnique({ where: { id: productId } });
  if (!p) return { ok: false, error: "کاڵا نەدۆزرایەوە" };
  const base = p.compareAtPrice && p.compareAtPrice > p.price ? p.compareAtPrice : p.price;
  const nextPrice = Math.max(1000, Math.round((base * (100 - pct)) / 100 / 500) * 500);
  await db.product.update({ where: { id: productId }, data: { compareAtPrice: base, price: nextPrice } });
  revalidatePath("/");
  revalidatePath("/admin/discounts");
  return { ok: true };
}

export async function removeDiscountAction(productId: string) {
  await requireStaff();
  const p = await db.product.findUnique({ where: { id: productId } });
  if (!p || !p.compareAtPrice) return { ok: false, error: "داشکاندنی نییە" };
  await db.product.update({ where: { id: productId }, data: { price: p.compareAtPrice, compareAtPrice: null } });
  revalidatePath("/");
  revalidatePath("/admin/discounts");
  return { ok: true };
}

export async function createPurchaseBillAction(fd: FormData) {
  const staff = await requireStaff();
  const variantId = String(fd.get("variantId") ?? "");
  const supplier = String(fd.get("supplier") ?? "").trim() || null;
  const qty = Number(fd.get("qty"));
  const purchaseTotal = Number(fd.get("purchaseTotal"));
  const shippingTotal = Number(fd.get("shippingTotal") || 0);
  if (!variantId || !Number.isInteger(qty) || qty < 1 || !Number.isFinite(purchaseTotal) || purchaseTotal < 0 || !Number.isFinite(shippingTotal) || shippingTotal < 0) {
    return { ok: false, error: "زانیارییەکانی بیڵ هەڵەن." };
  }

  const variant = await db.variant.findUnique({ where: { id: variantId }, include: { product: { include: { variants: true } } } });
  if (!variant) return { ok: false, error: "کاڵا نەدۆزرایەوە." };

  const batchTotal = Math.round(purchaseTotal + shippingTotal);
  const batchUnitCost = Math.round(batchTotal / qty);
  const existingStock = variant.product.variants.reduce((s, v) => s + v.stock, 0);
  const newAvgCost = Math.round(((variant.product.avgCost || batchUnitCost) * existingStock + batchTotal) / (existingStock + qty));
  const code = `BILL-${Date.now().toString(36).toUpperCase()}`;

  await db.$transaction([
    db.variant.update({ where: { id: variantId }, data: { stock: { increment: qty } } }),
    db.product.update({ where: { id: variant.productId }, data: { avgCost: newAvgCost } }),
    db.purchaseBill.create({
      data: { code, productId: variant.productId, variantId, supplier, qty, purchaseTotal: Math.round(purchaseTotal), shippingTotal: Math.round(shippingTotal), unitCost: batchUnitCost },
    }),
    db.stockMovement.create({ data: { variantId, delta: qty, reason: "PURCHASE", ref: code, userEmail: staff.email } }),
  ]);

  revalidatePath("/admin/accounting");
  revalidatePath("/admin/products");
  revalidatePath("/");
  return { ok: true, newAvgCost };
}

export async function updateCityFeeAction(cityId: string, deliveryFee: number, active: boolean) {
  await requireAdmin();
  if (!Number.isInteger(deliveryFee) || deliveryFee < 0) return { ok: false, error: "نرخ هەڵەیە" };
  await db.city.update({ where: { id: cityId }, data: { deliveryFee, active } });
  revalidatePath("/checkout");
  revalidatePath("/admin/settings");
  return { ok: true };
}

export async function addCourierAction(fd: FormData) {
  await requireAdmin();
  const name = String(fd.get("name") ?? "").trim();
  if (name.length < 2) return { ok: false, error: "ناو کورتە" };
  await db.courier.upsert({ where: { name }, update: { active: true }, create: { name } });
  revalidatePath("/admin/settings");
  revalidatePath("/admin");
  return { ok: true };
}
