import { db } from "@/lib/db";
import { formatIQD } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const orders = await db.order.findMany({
    where: { status: { in: ["PACKING", "SHIPPED", "DELIVERED"] } },
    include: { items: true },
  });

  let revenue = 0;
  let cogs = 0;
  const bySource = new Map<string, number>();
  const byGender = { female: 0, male: 0 };
  const byProduct = new Map<string, { qty: number; rev: number }>();

  for (const o of orders) {
    revenue += o.subtotal;
    const src = o.source || "نەنووسراو";
    bySource.set(src, (bySource.get(src) ?? 0) + 1);
    if (o.gender === "female") byGender.female++;
    if (o.gender === "male") byGender.male++;
    for (const it of o.items) {
      cogs += it.unitCost * it.qty;
      const cur = byProduct.get(it.productName) ?? { qty: 0, rev: 0 };
      byProduct.set(it.productName, { qty: cur.qty + it.qty, rev: cur.rev + it.unitPrice * it.qty });
    }
  }

  const grossProfit = revenue - cogs;
  const sources = [...bySource.entries()].sort((a, b) => b[1] - a[1]);
  const topProducts = [...byProduct.entries()].sort((a, b) => b[1].rev - a[1].rev).slice(0, 8);
  const totalGender = byGender.female + byGender.male;
  const fPct = totalGender ? Math.round((byGender.female / totalGender) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-black">ئامار و شیکاری قازانج (داتای ڕاستەقینە)</h1>
        <p className="text-xs text-leather-600">لەسەر بنەمای داواکارییە چالاک و گەیەندراوەکان حیساب کراوە (بێ داواکارییە هەڵوەشاوەکان).</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card p-5"><p className="text-xs font-bold text-leather-600">کۆی فرۆشی کاڵا</p><p className="mt-1 text-2xl font-black">{formatIQD(revenue)}</p></div>
        <div className="card p-5"><p className="text-xs font-bold text-leather-600">کۆی تێچووی کاڵا (COGS)</p><p className="mt-1 text-2xl font-black text-leather-700">{formatIQD(cogs)}</p></div>
        <div className="card p-5"><p className="text-xs font-bold text-leather-600">قازانجی سەرەتایی (Gross Profit)</p><p className="mt-1 text-2xl font-black text-emerald-700">{formatIQD(grossProfit)}</p></div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-4 font-extrabold">سەرچاوەی داواکارییەکان</h2>
          {sources.length === 0 ? <p className="text-xs text-leather-500">هێشتا هیچ داواکارییەک نییە.</p> : (
            <div className="space-y-3">
              {sources.map(([src, count]) => {
                const pct = Math.round((count / orders.length) * 100);
                return (
                  <div key={src}>
                    <div className="mb-1 flex justify-between text-xs font-bold"><span>{src}</span><span>{count} ({pct}%)</span></div>
                    <div className="h-3 overflow-hidden rounded-full bg-leather-100"><div className="leather-tan h-full rounded-full" style={{ width: `${pct}%` }} /></div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="mb-4 font-extrabold">ڕەگەزی کڕیاران</h2>
          {totalGender === 0 ? <p className="text-xs text-leather-500">هێشتا داتا نییە.</p> : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="rounded-xl border border-pink-200 bg-pink-50 p-4"><p className="text-2xl font-black text-pink-900">{fPct}%</p><p className="text-xs font-bold text-pink-700">ئافرەت ({byGender.female})</p></div>
                <div className="rounded-xl border border-sky-200 bg-sky-50 p-4"><p className="text-2xl font-black text-sky-900">{100 - fPct}%</p><p className="text-xs font-bold text-sky-700">پیاو ({byGender.male})</p></div>
              </div>
              <div className="flex h-3.5 overflow-hidden rounded-full"><div className="bg-pink-500" style={{ width: `${fPct}%` }} /><div className="bg-sky-600" style={{ width: `${100 - fPct}%` }} /></div>
            </div>
          )}
        </div>
      </div>

      <div className="card p-5">
        <h2 className="mb-3 font-extrabold">پڕفرۆشترین بەرهەمەکان</h2>
        {topProducts.length === 0 ? <p className="text-xs text-leather-500">هێشتا فرۆش تۆمار نەکراوە.</p> : (
          <div className="divide-y divide-leather-100 text-sm">
            {topProducts.map(([name, s]) => (
              <div key={name} className="flex items-center justify-between py-2.5">
                <span className="font-bold">{name}</span>
                <span className="text-xs font-black">{s.qty} دانە • {formatIQD(s.rev)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
