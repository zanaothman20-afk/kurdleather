"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Barcode, Check, Printer, Send, XCircle } from "lucide-react";
import { toast } from "sonner";
import { dispatchOrderAction, scanBarcodeAction, updateOrderStatusAction } from "@/app/admin/actions";
import { displayPhone, formatIQD } from "@/lib/format";

type OrderData = {
  id: string; code: string; customerName: string; phone: string; city: string; address: string;
  note: string | null; source: string | null; total: number; createdAt: Date;
  items: { id: string; productName: string; colorName: string; size: string; barcode: string; qty: number; scannedQty: number }[];
};

export function PackingCard({ order, couriers }: { order: OrderData; couriers: { id: string; name: string }[] }) {
  const [scanInput, setScanInput] = useState("");
  const [courierId, setCourierId] = useState(couriers[0]?.id ?? "");
  const [trackingNo, setTrackingNo] = useState("");
  const [pending, start] = useTransition();

  const allScanned = order.items.every((i) => i.scannedQty >= i.qty);

  function scan(code: string) {
    if (!code.trim()) return;
    start(async () => {
      const res = await scanBarcodeAction(order.id, code);
      if (res.ok) {
        toast.success(res.message);
        setScanInput("");
      } else {
        toast.error(res.error);
      }
    });
  }

  function dispatch() {
    start(async () => {
      const res = await dispatchOrderAction(order.id, courierId, trackingNo);
      if (res.ok) toast.success(`داواکاری (${order.code}) نێردرا بۆ گەیاندن!`);
      else toast.error(res.error);
    });
  }

  function cancel() {
    if (!confirm(`دڵنیایت لە هەڵوەشاندنەوەی ${order.code}؟ کاڵاکان دەگەڕێنەوە ناو کۆگا.`)) return;
    start(async () => {
      const res = await updateOrderStatusAction(order.id, "CANCELLED");
      if (res.ok) toast.warning(`داواکاری (${order.code}) هەڵوەشایەوە و کۆگا گەڕێندرایەوە.`);
      else toast.error(res.error);
    });
  }

  return (
    <div className="card flex flex-col justify-between overflow-hidden">
      <div>
        <div className="flex items-start justify-between border-b border-leather-100 bg-leather-50 p-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-black" dir="ltr">{order.code}</span>
              <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold text-leather-950">پێچانەوە</span>
              {order.source && <span className="rounded-md bg-leather-200 px-2 py-0.5 text-[10px] font-bold">{order.source}</span>}
            </div>
            <p className="mt-1 text-xs font-bold text-leather-800">{order.customerName} • <span dir="ltr">{displayPhone(order.phone)}</span></p>
            <p className="text-[11px] text-leather-600">{order.city} — {order.address}</p>
            {order.note && <p className="mt-1 text-[11px] font-semibold text-amber-800">تێبینی: {order.note}</p>}
          </div>
          <div className="text-left">
            <p className="text-sm font-black">{formatIQD(order.total)}</p>
            <button onClick={cancel} disabled={pending} className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-red-600 hover:underline">
              <XCircle className="size-3" /> هەڵوەشاندنەوە
            </button>
          </div>
        </div>

        <div className="space-y-2.5 p-4">
          <form onSubmit={(e) => { e.preventDefault(); scan(scanInput); }} className="flex gap-2">
            <input
              value={scanInput}
              onChange={(e) => setScanInput(e.target.value)}
              dir="ltr"
              placeholder="بارکۆد سکان بکە (USB Scanner)..."
              className="input py-2 font-mono text-xs"
            />
            <button type="submit" disabled={pending || !scanInput.trim()} className="btn-dark shrink-0 py-2 text-xs">
              <Barcode className="size-4" /> سکان
            </button>
          </form>

          {order.items.map((it) => {
            const done = it.scannedQty >= it.qty;
            return (
              <div key={it.id} className={`flex items-center justify-between rounded-xl border p-2.5 ${done ? "border-emerald-200 bg-emerald-50/70" : "border-leather-200 bg-leather-50/50"}`}>
                <div>
                  <p className="text-xs font-extrabold">{it.productName} (×{it.qty})</p>
                  <p className="text-[11px] text-leather-700">ڕەنگ: <strong>{it.colorName}</strong> | قەبارە: <strong>{it.size}</strong></p>
                  <p className="font-mono text-[10px] text-leather-500" dir="ltr">{it.barcode} ({it.scannedQty}/{it.qty})</p>
                </div>
                <button
                  type="button"
                  disabled={done || pending}
                  onClick={() => scan(it.barcode)}
                  className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${done ? "bg-emerald-600 text-white" : "leather-dark text-amber-300"}`}
                >
                  {done ? <Check className="size-3.5" /> : <Barcode className="size-3.5" />}
                  {done ? "سکان کرا" : "سکانکردن"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-2 border-t border-leather-100 bg-leather-50/60 p-4">
        <div className="grid grid-cols-2 gap-2">
          <select className="input py-2 text-xs" value={courierId} onChange={(e) => setCourierId(e.target.value)}>
            {couriers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input value={trackingNo} onChange={(e) => setTrackingNo(e.target.value)} dir="ltr" placeholder="Tracking # (ئارەزوومەندانە)" className="input py-2 text-xs" />
        </div>
        <div className="flex gap-2">
          <button onClick={dispatch} disabled={!allScanned || pending || !courierId} className="btn-primary flex-1 py-2 text-xs">
            <Send className="size-3.5 text-amber-300" />
            {allScanned ? "ناردن بۆ کۆمپانیای گەیاندن" : "سەرەتا هەموو بارکۆدەکان سکان بکە"}
          </button>
          <Link href={`/admin/orders/${order.id}/label`} target="_blank" className="btn-ghost px-3" title="چاپی لەیبڵ">
            <Printer className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
