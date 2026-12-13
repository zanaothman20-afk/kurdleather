import Link from "next/link";
import Image from "next/image";
import { Crown, ArrowDown, Ruler, PackageOpen } from "lucide-react";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { MATERIALS } from "@/lib/format";
import { getLocale } from "@/lib/locale";
import { getDict, pickLang } from "@/lib/i18n";
import { Filters } from "@/components/store/filters";
import { ProductCard } from "@/components/store/product-card";

type SP = Promise<{ q?: string; category?: string; color?: string; material?: string; special?: string }>;

export default async function HomePage({ searchParams }: { searchParams: SP }) {
  const [sp, locale] = await Promise.all([searchParams, getLocale()]);
  const t = getDict(locale);

  const where: Prisma.ProductWhereInput = { isActive: true };
  if (sp.q) {
    const q = sp.q.slice(0, 60);
    where.OR = [
      { name: { contains: q, mode: "insensitive" } },
      { nameAr: { contains: q, mode: "insensitive" } },
      { nameEn: { contains: q, mode: "insensitive" } },
      { brand: { contains: q, mode: "insensitive" } },
      { category: { name: { contains: q, mode: "insensitive" } } },
    ];
  }
  if (sp.category) where.category = { slug: sp.category };
  if (sp.material && MATERIALS[sp.material]) where.material = sp.material;
  if (sp.color) where.variants = { some: { colorName: sp.color } };
  if (sp.special === "instock") where.variants = { some: { stock: { gt: 0 }, ...(sp.color ? { colorName: sp.color } : {}) } };
  if (sp.special === "video") where.videoUrl = { not: null };

  const [categories, colorRows, productsRaw] = await Promise.all([
    db.category.findMany({ orderBy: { sort: "asc" } }),
    db.variant.findMany({ distinct: ["colorName"], select: { colorName: true, colorHex: true } }),
    db.product.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: { category: true, images: { orderBy: { sort: "asc" }, take: 1 }, variants: { select: { colorName: true, colorHex: true, stock: true } } },
    }),
  ]);
  const products = sp.special === "discount" ? productsRaw.filter((p) => p.compareAtPrice && p.compareAtPrice > p.price) : productsRaw;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      <section className="leather-dark relative mb-8 overflow-hidden rounded-3xl border border-leather-800 p-6 text-white shadow-2xl sm:p-10">
        <div className="stitch relative z-10 flex flex-col items-center justify-between gap-8 rounded-2xl p-5 sm:p-8 lg:flex-row">
          <div className="max-w-2xl">
            <span className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-leather-600/60 bg-leather-800/80 px-3.5 py-1 text-xs font-bold text-amber-300">
              <Crown className="size-3.5" /> {t.heroBadge}
            </span>
            <h1 className="mb-3 text-2xl font-black leading-tight text-leather-50 sm:text-4xl">{t.heroTitle}</h1>
            <p className="mb-6 text-sm leading-relaxed text-leather-200 sm:text-base">{t.heroDesc}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#catalog" className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-6 py-3 text-sm font-extrabold text-leather-950 shadow-lg hover:bg-amber-400">
                {t.viewProducts} <ArrowDown className="size-4" />
              </a>
              <Link href="/size-guide" className="inline-flex items-center gap-1.5 rounded-xl border border-leather-500/40 bg-white/10 px-5 py-3 text-sm font-bold text-leather-100 hover:bg-white/20">
                <Ruler className="size-4 text-amber-400" /> {t.sizeGuide}
              </Link>
            </div>
          </div>
          <div className="grid w-full shrink-0 grid-cols-2 gap-3.5 lg:w-auto">
            {[
              { slug: "women-bags", label: t.womenBags, tag: t.italianLeather, img: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=500&q=80" },
              { slug: "jackets", label: t.leatherJackets, tag: t.handmade, img: "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=500&q=80" },
            ].map((c, i) => (
              <Link key={c.slug} href={`/?category=${c.slug}#catalog`} className={`group relative h-48 w-full overflow-hidden rounded-2xl border border-leather-600/60 shadow-lg sm:w-44 ${i ? "sm:mt-5" : ""}`}>
                <Image src={c.img} alt={c.label} fill sizes="176px" className="object-cover transition-transform duration-500 group-hover:scale-110" priority />
                <span className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-leather-950/90 via-leather-950/20 to-transparent p-3">
                  <span className="text-[10px] font-bold text-amber-300">{c.tag}</span>
                  <span className="text-sm font-extrabold">{c.label}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Filters
        locale={locale}
        categories={categories.map((c) => ({ slug: c.slug, name: pickLang(locale, c.name, c.nameAr, c.nameEn) }))}
        colors={colorRows}
      />

      <section aria-labelledby="grid-title">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="grid-title" className="text-lg font-black sm:text-xl">
            {t.availableCollection} <span className="mx-1 text-sm font-medium text-leather-600">({products.length} {t.productsCount})</span>
          </h2>
        </div>
        {products.length === 0 ? (
          <div className="card py-12 text-center">
            <PackageOpen className="mx-auto mb-3 size-10 text-leather-300" />
            <p className="font-bold text-leather-800">{t.noProducts}</p>
            <Link href="/#catalog" className="btn-ghost mt-3">{t.showAll}</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} locale={locale} priority={i < 4} />
            ))}
          </div>
        )}
      </section>

      <section className="leather-dark mt-14 rounded-3xl border border-leather-800 p-6 text-white shadow-xl sm:p-8">
        <div className="stitch rounded-2xl p-5 sm:p-6">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="mt-2 text-xl font-black sm:text-2xl">{t.stepsTitle}</h2>
            <p className="mt-1 text-xs text-leather-200 sm:text-sm">{t.stepsSub}</p>
          </div>
          <ol className="grid grid-cols-2 gap-3.5 md:grid-cols-3 lg:grid-cols-6">
            {t.steps.map(([title, desc], i) => (
              <li key={title} className="rounded-2xl border border-leather-600/40 bg-white/5 p-4 text-center">
                <span className="mx-auto mb-2 flex size-10 items-center justify-center rounded-full bg-amber-500 font-black text-leather-950">
                  {locale === "en" ? i + 1 : (i + 1).toLocaleString("ar-IQ")}
                </span>
                <h3 className="text-xs font-bold text-amber-200 sm:text-sm">{title}</h3>
                <p className="mt-1 text-[11px] text-leather-200">{desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
