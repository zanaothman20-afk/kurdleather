import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Package, Truck, XCircle } from "lucide-react";
import { db } from "@/lib/db";
import { maskPhone } from "@/lib/format";
import { getLocale } from "@/lib/locale";
import { formatMoney, getDict } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function OrderStatusPage({ params }: { params: Promise<{ code: string }> }) {
  const [{ code }, locale] = await Promise.all([params, getLocale()]);
  const t = getDict(locale);
  const order = await db.order.findUnique({ where: { code: code.toUpperCase() }, include: { items: true, courier: true } });
  if (!order) notFound();

  const Icon = order.status === "DELIVERED" ? CheckCircle2 : order.status === "SHIPPED" ? Truck : order.status === "PACKING" ? Package : XCircle;

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <div className="card overflow-hidden">
        <div className="leather-dark p-6 text-white">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs text-amber-300">{t.orderCode}</p>
              <h1 className="font-mono text-2xl font-black" dir="ltr">{order.code}</h1>
            </div>
            <span className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-amber-200">
              <Icon className="size-4" /> {t.statuses[order.status]}
            </span>
          </div>
        </div>
        <div className="space-y-5 p-6 text-sm">
          <div className="grid grid-cols-1 gap-2 rounded-xl bg-leather-50 p-4 text-xs sm:grid-cols-2">
            <p><strong>{t.recipient}:</strong> {order.customerName}</p>
            <p><strong>{t.phone}:</strong> <span dir="ltr">{maskPhone(order.phone)}</span></p>
            <p><strong>{t.city}:</strong> {order.city}</p>
            {order.courier && <p><strong>{t.courier}:</strong> {order.courier.name}{order.trackingNo ? ` (${order.trackingNo})` : ""}</p>}
          </div>

          <div className="divide-y divide-leather-100 rounded-xl border border-leather-200">
            {order.items.map((it) => (
              <div key={it.id} className="flex items-center justify-between p-3 text-xs">
                <div>
                  <p className="font-bold">{it.productName}</p>
                  <p className="text-leather-600">{it.colorName} • {it.size} × {it.qty}</p>
                </div>
                <span className="font-extrabold">{formatMoney(it.unitPrice * it.qty, locale)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 border-t border-leather-200 pt-3 text-sm">
            <div className="flex justify-between text-leather-600"><span>{t.subtotal}</span><span>{formatMoney(order.subtotal, locale)}</span></div>
            <div className="flex justify-between text-leather-600"><span>{t.delivery}</span><span>{formatMoney(order.deliveryFee, locale)}</span></div>
            <div className="flex justify-between text-base font-black"><span>{t.totalCod}</span><span>{formatMoney(order.total, locale)}</span></div>
          </div>

          <Link href="/" className="btn-ghost w-full py-2.5">{t.backToStore}</Link>
        </div>
      </div>
    </main>
  );
}
