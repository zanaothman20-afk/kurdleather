import { db } from "@/lib/db";
import { ProductsManager } from "@/components/admin/products-manager";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    db.product.findMany({
      orderBy: { createdAt: "desc" },
      include: { category: true, images: { orderBy: { sort: "asc" } }, variants: { orderBy: [{ colorName: "asc" }, { size: "asc" }] } },
    }),
    db.category.findMany({ orderBy: { sort: "asc" } }),
  ]);

  return <ProductsManager products={products} categories={categories} />;
}
