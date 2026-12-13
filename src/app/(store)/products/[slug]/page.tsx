import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { db } from "@/lib/db";
import { getLocale } from "@/lib/locale";
import { getDict, isRtl, pickLang } from "@/lib/i18n";
import { ProductDetail } from "@/components/store/product-detail";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const p = await db.product.findUnique({ where: { slug }, include: { images: { orderBy: { sort: "asc" }, take: 1 } } });
  if (!p) return { title: "Not Found" };
  const name = pickLang(locale, p.name, p.nameAr, p.nameEn);
  const desc = pickLang(locale, p.description, p.descriptionAr, p.descriptionEn).slice(0, 155);
  return { title: name, description: desc, openGraph: { title: name, description: desc, images: p.images[0]?.url ? [p.images[0].url] : [] } };
}

export default async function ProductPage({ params }: Props) {
  const [{ slug }, locale] = await Promise.all([params, getLocale()]);
  const t = getDict(locale);
  const p = await db.product.findFirst({
    where: { slug, isActive: true },
    include: {
      category: true,
      images: { orderBy: { sort: "asc" } },
      variants: { orderBy: [{ colorName: "asc" }, { size: "asc" }] },
    },
  });
  if (!p) notFound();

  const name = pickLang(locale, p.name, p.nameAr, p.nameEn);
  const catName = pickLang(locale, p.category.name, p.category.nameAr, p.category.nameEn);
  const description = pickLang(locale, p.description, p.descriptionAr, p.descriptionEn);
  const Sep = isRtl(locale) ? ChevronLeft : ChevronRight;
  const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    brand: { "@type": "Brand", name: p.brand },
    description,
    image: p.images.map((i) => i.url),
    offers: {
      "@type": "Offer",
      priceCurrency: "IQD",
      price: p.price,
      availability: totalStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav className="mb-4 flex items-center gap-1.5 text-xs font-bold text-leather-600" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-leather-900">{t.home}</Link>
        <Sep className="size-3.5" />
        <Link href={`/?category=${p.category.slug}#catalog`} className="hover:text-leather-900">{catName}</Link>
        <Sep className="size-3.5" />
        <span className="truncate text-leather-900">{name}</span>
      </nav>
      <ProductDetail
        locale={locale}
        product={{
          slug: p.slug,
          name,
          brand: p.brand,
          price: p.price,
          compareAtPrice: p.compareAtPrice,
          materialLabel: pickLang(locale, p.materialLabel, p.materialLabelAr, p.materialLabelEn),
          description,
          careTips: pickLang(locale, p.careTips, p.careTipsAr, p.careTipsEn),
          dimensions: pickLang(locale, p.dimensions, p.dimensionsAr, p.dimensionsEn),
          warranty: pickLang(locale, p.warranty, p.warrantyAr, p.warrantyEn),
          videoUrl: p.videoUrl,
          categoryName: catName,
          images: p.images,
          variants: p.variants,
        }}
      />
    </main>
  );
}
