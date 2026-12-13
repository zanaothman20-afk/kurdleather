import { db } from "@/lib/db";
import { DiscountCard } from "@/components/admin/discount-card";

export const dynamic = "force-dynamic";

export default async function AdminDiscountsPage() {
  const products = await db.product.findMany({
    where: { isActive: true },
    orderBy: { name: "asc" },
    include: { images: { orderBy: { sort: "asc" }, take: 1 } },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black">بەڕێوەبردنی داشکاندنەکان</h1>
        <p className="text-xs text-leather-600">هەر داشکاندنێک لێرە دابنێیت، ڕاستەوخۆ نرخی پێشوو و نرخی نوێ لە فرۆشگاکەدا دەردەکەوێت.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <DiscountCard key={p.id} product={{ id: p.id, name: p.name, price: p.price, compareAtPrice: p.compareAtPrice, image: p.images[0]?.url ?? "" }} />
        ))}
      </div>
    </div>
  );
}
