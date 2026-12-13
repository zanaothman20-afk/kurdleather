import { Coins, PackageOpen, Warehouse, AlertTriangle } from "lucide-react";
import { db } from "@/lib/db";
import { formatIQD } from "@/lib/format";
import { PackingCard } from "@/components/admin/packing-card";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [packingOrders, deliveredAgg, stockAgg, lowVariants, couriers] = await Promise.all([
    db.order.findMany({ where: { status: "PACKING" }, orderBy: { createdAt: "asc" }, include: { items: true } }),
    db.order.aggregate({ where: { status: { in: ["PACKING", "SHIPPED", "DELIVERED"] } }, _sum: { total: true } }),
    db.variant.aggregate({ _sum: { stock: true } }),
    db.variant.count({ where: { stock: { lte: 2 }, product: { isActive: true } } }),
    db.courier.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);

  const kpis = [
    { label: "کۆی فرۆش", value: formatIQD(deliveredAgg._sum.total ?? 0), icon: Coins, cls: "leather-tan text-amber-300" },
    { label: "داواکاری لە پێچانەوەدا", value: `${packingOrders.length} داواکاری`, icon: PackageOpen, cls: "leather-dark text-amber-400" },
    { label: "کۆی پارچەی ناو کۆگا", value: `${stockAgg._sum.stock ?? 0} پارچە`, icon: Warehouse, cls: "bg-leather-100 text-leather-800 border border-leather-200" },
    { label: "جۆری کەم لە کۆگا (≤ ٢)", value: `${lowVariants} جۆر`, icon: AlertTriangle, cls: "bg-red-50 text-red-600 border border-red-200" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="card flex items-center justify-between p-4 sm:p-5">
            <div>
              <p className="text-xs font-bold text-leather-600">{k.label}</p>
              <p className="mt-1 text-lg font-black sm:text-xl">{k.value}</p>
            </div>
            <div className={`flex size-11 items-center justify-center rounded-2xl ${k.cls}`}>
              <k.icon className="size-5" />
            </div>
          </div>
        ))}
      </div>

      <section className="space-y-4">
        <div>
          <h1 className="text-lg font-black">داواکارییە چالاکەکان — سکانکردنی بارکۆد و پێچانەوە</h1>
          <p className="text-xs text-leather-600">بە سکانەری USB بارکۆدی هەر کاڵایەک سکان بکە (یان دوگمەی سکان دابگرە)، پاشان کۆمپانیای گەیاندن هەڵبژێرە و لەیبڵ چاپ بکە.</p>
        </div>

        {packingOrders.length === 0 ? (
          <div className="card p-10 text-center font-bold text-leather-600">
            هیچ داواکارییەکی چاوەڕوانی پێچانەوە نییە ✓
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {packingOrders.map((o) => (
              <PackingCard key={o.id} order={o} couriers={couriers} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
