"use client";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { createPurchaseBillAction } from "@/app/admin/actions";
import { formatIQD } from "@/lib/format";

export function BillForm({ variants }: { variants: { id: string; label: string }[] }) {
  const [qty, setQty] = useState(10);
  const [purchase, setPurchase] = useState(0);
  const [shipping, setShipping] = useState(0);
  const [pending, start] = useTransition();

  const total = purchase + shipping;
  const avg = qty > 0 ? Math.round(total / qty) : 0;

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    start(async () => {
      const res = await createPurchaseBillAction(fd);
      if (res.ok) {
        toast.success(`بیڵ تۆمارکرا! تێکڕای تێچووی نوێ: ${formatIQD(res.newAvgCost!)}`);
        form.reset();
        setPurchase(0);
        setShipping(0);
      } else {
        toast.error(res.error);
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-3 text-xs">
      <div>
        <label className="label">کاڵا و جۆر *</label>
        <select name="variantId" required className="input">
          {variants.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
        </select>
      </div>
      <div>
        <label className="label">دابینکەر (ئارەزوومەندانە)</label>
        <input name="supplier" className="input" placeholder="ناوی کارگە یان کۆمپانیا" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="label">ژمارە *</label>
          <input name="qty" type="number" min={1} required value={qty} onChange={(e) => setQty(Number(e.target.value))} className="input" />
        </div>
        <div>
          <label className="label">کۆی بیڵی کڕین (د.ع) *</label>
          <input name="purchaseTotal" type="number" min={0} required value={purchase || ""} onChange={(e) => setPurchase(Number(e.target.value))} className="input" />
        </div>
      </div>
      <div>
        <label className="label">گەیاندن و گومرگ (د.ع)</label>
        <input name="shippingTotal" type="number" min={0} value={shipping || ""} onChange={(e) => setShipping(Number(e.target.value))} className="input" />
      </div>

      <div className="leather-dark space-y-1 rounded-xl p-3.5 text-white">
        <div className="flex justify-between text-leather-200"><span>کۆی گشتی:</span><span className="font-bold">{formatIQD(total)}</span></div>
        <div className="flex justify-between border-t border-leather-700 pt-1 text-sm font-black text-amber-300">
          <span>تێکڕای ١ دانە:</span><span>{formatIQD(avg)}</span>
        </div>
      </div>

      <button disabled={pending} className="btn-primary w-full py-2.5 text-xs">
        {pending ? "تۆمارکردن..." : "تۆمارکردنی بیڵ و زیادکردنی کۆگا"}
      </button>
    </form>
  );
}
