"use client";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { addCourierAction, updateCityFeeAction } from "@/app/admin/actions";

type City = { id: string; name: string; deliveryFee: number; active: boolean };
type Integration = { name: string; ok: boolean; detail: string };

export function SettingsForms({ cities, couriers, integrations }: { cities: City[]; couriers: { id: string; name: string }[]; integrations: Integration[] }) {
  const [fees, setFees] = useState<Record<string, { fee: number; active: boolean }>>(
    Object.fromEntries(cities.map((c) => [c.id, { fee: c.deliveryFee, active: c.active }])),
  );
  const [pending, start] = useTransition();

  function saveCity(id: string) {
    const v = fees[id];
    start(async () => {
      const res = await updateCityFeeAction(id, v.fee, v.active);
      if (res.ok) toast.success("نرخی گەیاندن پاشەکەوت کرا ✓");
      else toast.error(res.error);
    });
  }

  function addCourier(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    start(async () => {
      const res = await addCourierAction(new FormData(form));
      if (res.ok) { toast.success("کۆمپانیای گەیاندن زیادکرا ✓"); form.reset(); }
      else toast.error(res.error);
    });
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-black">ڕێکخستنەکان و بەستنەوەکان</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {integrations.map((i) => (
          <div key={i.name} className="card flex items-center justify-between p-4">
            <div>
              <p className="text-sm font-extrabold">{i.name}</p>
              <p className="text-xs text-leather-600" dir="ltr">{i.detail}</p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${i.ok ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"}`}>
              {i.ok ? "● چالاکە" : "● ڕێکخستنی پێویستە"}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-3 font-extrabold">نرخی گەیاندن بەپێی شار (د.ع)</h2>
          <div className="space-y-2">
            {cities.map((c) => (
              <div key={c.id} className="flex items-center gap-2 text-xs">
                <span className="w-36 font-bold">{c.name}</span>
                <input
                  type="number"
                  step={500}
                  min={0}
                  className="input w-28 py-1.5 text-xs"
                  value={fees[c.id].fee}
                  onChange={(e) => setFees((p) => ({ ...p, [c.id]: { ...p[c.id], fee: Number(e.target.value) } }))}
                />
                <label className="flex items-center gap-1">
                  <input type="checkbox" checked={fees[c.id].active} onChange={(e) => setFees((p) => ({ ...p, [c.id]: { ...p[c.id], active: e.target.checked } }))} />
                  چالاک
                </label>
                <button disabled={pending} onClick={() => saveCity(c.id)} className="btn-ghost mr-auto">پاشەکەوت</button>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="mb-3 font-extrabold">کۆمپانیاکانی گەیاندن</h2>
          <ul className="mb-4 space-y-1.5 text-sm">
            {couriers.map((c) => <li key={c.id} className="rounded-xl bg-leather-50 px-3 py-2 font-bold">{c.name}</li>)}
          </ul>
          <form onSubmit={addCourier} className="flex gap-2">
            <input name="name" required placeholder="ناوی کۆمپانیای نوێ..." className="input flex-1 text-xs" />
            <button disabled={pending} className="btn-dark text-xs">زیادکردن</button>
          </form>
        </div>
      </div>
    </div>
  );
}
