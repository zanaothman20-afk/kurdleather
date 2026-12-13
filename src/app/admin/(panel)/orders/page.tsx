import Link from "next/link";
import { Printer } from "lucide-react";
import type { OrderStatus } from "@prisma/client";
import { db } from "@/lib/db";
import { displayPhone, formatIQD, STATUS_LABEL } from "@/lib/format";
import { OrderStatusButtons } from "@/components/admin/order-status-buttons";

export const dynamic = "force-dynamic";

const VALID: OrderStatus[] = ["PACKING", "SHIPPED", "DELIVERED", "CANCELLED", "RETURNED"];

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const filter = VALID.includes(status as OrderStatus) ? (status as OrderStatus) : undefined;

  const orders = await db.order.findMany({
    where: filter ? { status: filter } : {},
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { items: true, courier: true },
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-black">مێژووی داواکارییەکان و گەیاندن</h1>
        <div className="flex flex-wrap gap-1.5">
          <Link href="/admin/orders" className={`rounded-lg px-3 py-1.5 text-xs font-bold ${!filter ? "leather-dark text-amber-300" : "bg-white border border-leather-200"}`}>هەمووی</Link>
          {VALID.map((s) => (
            <Link key={s} href={`/admin/orders?status=${s}`} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${filter === s ? "leather-dark text-amber-300" : "bg-white border border-leather-200"}`}>
              {STATUS_LABEL[s]}
            </Link>
          ))}
        </div>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-right text-xs sm:text-sm">
          <thead className="leather-dark text-amber-200">
            <tr>
              <th className="th">کۆد</th>
              <th className="th">کڕیار</th>
              <th className="th">کاڵاکان</th>
              <th className="th">گەیاندن</th>
              <th className="th">کۆی گشتی</th>
              <th className="th">دۆخ</th>
              <th className="th text-center">کردار</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-leather-100">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-leather-50/70">
                <td className="td">
                  <p className="font-mono font-black" dir="ltr">{o.code}</p>
                  <p className="text-[10px] text-leather-500">{o.createdAt.toLocaleDateString("en-GB")}</p>
                </td>
                <td className="td">
                  <p className="font-bold">{o.customerName}</p>
                  <p className="text-[11px] text-leather-600">{o.city} — {o.address}</p>
                  <p className="text-[11px] text-leather-600" dir="ltr">{displayPhone(o.phone)}</p>
                </td>
                <td className="td text-xs">
                  {o.items.map((i) => <p key={i.id}>{i.productName} ({i.colorName}/{i.size}) × {i.qty}</p>)}
                </td>
                <td className="td text-xs">
                  <p className="font-semibold">{o.courier?.name ?? "—"}</p>
                  {o.trackingNo && <p className="font-mono text-[10px] text-leather-500" dir="ltr">{o.trackingNo}</p>}
                </td>
                <td className="td font-black">{formatIQD(o.total)}</td>
                <td className="td">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    o.status === "DELIVERED" ? "bg-emerald-100 text-emerald-800"
                    : o.status === "SHIPPED" ? "bg-amber-100 text-amber-900"
                    : o.status === "PACKING" ? "bg-sky-100 text-sky-900"
                    : "bg-red-100 text-red-700"
                  }`}>
                    {STATUS_LABEL[o.status]}
                  </span>
                </td>
                <td className="td">
                  <div className="flex items-center justify-center gap-1.5">
                    <OrderStatusButtons orderId={o.id} code={o.code} status={o.status} />
                    <Link href={`/admin/orders/${o.id}/label`} target="_blank" className="btn-ghost p-2" title="چاپی لەیبڵ">
                      <Printer className="size-3.5" />
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr><td colSpan={7} className="p-8 text-center text-leather-500">هیچ داواکارییەک نییە.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
