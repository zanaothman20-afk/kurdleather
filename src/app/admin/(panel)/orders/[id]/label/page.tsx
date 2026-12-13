import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { displayPhone, formatIQD } from "@/lib/format";
import { PrintButton } from "@/components/admin/print-button";

export const dynamic = "force-dynamic";

export default async function ShippingLabelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await db.order.findUnique({ where: { id }, include: { items: true, courier: true } });
  if (!order) notFound();

  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="no-print flex items-center justify-between">
        <h1 className="font-black">ستیکەری گەیاندن (100×150mm)</h1>
        <PrintButton />
      </div>

      <div className="rounded-2xl border-2 border-black bg-white p-5 text-xs text-black print:rounded-none print:border print:p-3">
        <div className="flex items-center justify-between border-b-2 border-black pb-2">
          <span className="text-base font-black" dir="ltr">KurdLeather</span>
          <span className="font-mono text-sm font-black" dir="ltr">{order.code}</span>
        </div>

        <div className="space-y-1 border-b border-dashed border-black py-3">
          <p><strong>وەرگر:</strong> {order.customerName}</p>
          <p><strong>مۆبایل:</strong> <span dir="ltr" className="font-mono font-bold">{displayPhone(order.phone)}</span></p>
          <p><strong>شار:</strong> {order.city}</p>
          <p><strong>ناونیشان:</strong> {order.address}</p>
          {order.courier && <p><strong>کۆمپانیای گەیاندن:</strong> {order.courier.name}</p>}
          {order.note && <p><strong>تێبینی:</strong> {order.note}</p>}
        </div>

        <div className="space-y-1 border-b border-dashed border-black py-3">
          <p className="font-bold">ناوەڕۆکی پاکەت:</p>
          {order.items.map((i) => (
            <p key={i.id}>• {i.productName} [{i.colorName} / {i.size}] × {i.qty}</p>
          ))}
        </div>

        <div className="flex items-center justify-between border-b border-black py-3">
          <span>بڕی پارەی وەرگیراو (COD):</span>
          <span className="text-lg font-black">{formatIQD(order.total)}</span>
        </div>

        <div className="flex justify-center pt-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/barcode?text=${encodeURIComponent(order.code)}`} alt={order.code} className="max-h-20" />
        </div>
      </div>
    </div>
  );
}
