"use client";
import Image from "next/image";
import { useState, useTransition } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { applyDiscountAction, removeDiscountAction } from "@/app/admin/actions";
import { discountPct, formatIQD } from "@/lib/format";

export function DiscountCard({ product: p }: { product: { id: string; name: string; price: number; compareAtPrice: number | null; image: string } }) {
  const [pct, setPct] = useState("");
  const [pending, start] = useTransition();
  const activePct = discountPct(p.price, p.compareAtPrice);

  function apply() {
    start(async () => {
      const res = await applyDiscountAction(p.id, Number(pct));
      if (res.ok) { toast.success("داشکاندن جێبەجێ کرا ✓"); setPct(""); }
      else toast.error(res.error);
    });
  }

  function remove() {
    start(async () => {
      const res = await removeDiscountAction(p.id);
      if (res.ok) toast.success("داشکاندن لابرا");
      else toast.error(res.error);
    });
  }

  return (
    <div className={`card flex flex-col justify-between gap-3 p-4 ${activePct > 0 ? "border-red-300 bg-red-50/30" : ""}`}>
      <div className="flex items-center gap-3">
        {p.image && <Image src={p.image} alt="" width={56} height={56} className="size-14 shrink-0 rounded-xl border border-leather-200 object-cover" />}
        <div className="min-w-0">
          <h3 className="truncate text-sm font-extrabold">{p.name}</h3>
          <p className="text-xs text-leather-700">نرخی ئێستا: <strong>{formatIQD(p.price)}</strong></p>
          {activePct > 0 ? (
            <span className="mt-1 inline-block rounded bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">
              -{activePct}% (پێشوو: {formatIQD(p.compareAtPrice!)})
            </span>
          ) : (
            <span className="text-[11px] text-leather-500">بێ داشکاندن</span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-leather-200/70 pt-2">
        <input type="number" min={1} max={85} value={pct} onChange={(e) => setPct(e.target.value)} placeholder="ڕێژە ٪ (نموونە: 20)" className="input flex-1 py-2 text-xs" />
        <button disabled={pending || !pct} onClick={apply} className="btn-dark py-2 text-xs">داشکاندن</button>
        {activePct > 0 && (
          <button disabled={pending} onClick={remove} className="rounded-xl bg-red-100 p-2 text-red-700 hover:bg-red-200" title="لابردن">
            <X className="size-4" />
          </button>
        )}
      </div>
    </div>
  );
}
