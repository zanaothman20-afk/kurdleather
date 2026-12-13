import Image from "next/image";
import Link from "next/link";
import { Play, ShieldCheck, Eye, Ban } from "lucide-react";
import { discountPct } from "@/lib/format";
import { formatMoney, getDict, pickLang, type Locale } from "@/lib/i18n";

type P = {
  slug: string; name: string; nameAr: string | null; nameEn: string | null;
  brand: string; price: number; compareAtPrice: number | null;
  warranty: string; warrantyAr: string | null; warrantyEn: string | null;
  material: string; videoUrl: string | null;
  category: { name: string; nameAr: string | null; nameEn: string | null };
  images: { url: string }[];
  variants: { colorName: string; colorHex: string; stock: number }[];
};

export function ProductCard({ product: p, locale, priority }: { product: P; locale: Locale; priority?: boolean }) {
  const t = getDict(locale);
  const available = p.variants.reduce((s, v) => s + v.stock, 0);
  const out = available <= 0;
  const colors = [...new Map(p.variants.map((v) => [v.colorName, v.colorHex])).entries()];
  const pct = discountPct(p.price, p.compareAtPrice);
  const img = p.images[0]?.url ?? "https://placehold.co/600x500/5e3920/f6efe6?text=KurdLeather";
  const name = pickLang(locale, p.name, p.nameAr, p.nameEn);
  const catName = pickLang(locale, p.category.name, p.category.nameAr, p.category.nameEn);
  const warranty = pickLang(locale, p.warranty, p.warrantyAr, p.warrantyEn);
  const matLabel = t.materials[p.material as keyof typeof t.materials] ?? p.material;

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-leather-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_30px_-10px_rgba(63,36,20,0.18)]">
      <Link href={`/products/${p.slug}`} className="relative block h-56 overflow-hidden bg-leather-100">
        <Image src={img} alt={name} fill sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 25vw" priority={priority} className="object-cover transition-transform duration-500 group-hover:scale-105" />
        <span className="absolute start-3 top-3 flex flex-col gap-1.5">
          <span className="leather-dark rounded-lg px-2.5 py-1 text-[10px] font-extrabold text-amber-300 shadow-md" dir="ltr">{p.brand}</span>
          {pct > 0 && <span className="rounded-lg bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">-{pct}%</span>}
        </span>
        {p.videoUrl && (
          <span className="absolute end-3 top-3 flex items-center gap-1 rounded-full border border-white/20 bg-black/75 px-2.5 py-1 text-[10px] font-bold text-white">
            <Play className="size-2.5 fill-amber-400 text-amber-400" /> {t.videoBadge}
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/75 via-black/30 to-transparent p-3">
          <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${out ? "bg-red-600 text-white" : available <= 4 ? "bg-amber-400 text-leather-950" : "bg-emerald-600 text-white"}`}>
            {out ? t.outOfStock : available <= 4 ? t.leftInStock(available) : t.inStock}
          </span>
          <span className="flex items-center gap-1 rounded-full bg-white/90 px-2 py-1">
            {colors.map(([cName, hex]) => <span key={cName} title={cName} className="size-3 rounded-full border border-black/20" style={{ backgroundColor: hex }} />)}
          </span>
        </span>
      </Link>
      <div className="p-4">
        <p className="mb-1 text-[11px] font-semibold text-leather-600"><span className="font-extrabold text-leather-700">{catName}</span> • {matLabel}</p>
        <h3 className="line-clamp-2 text-sm font-extrabold leading-snug sm:text-base"><Link href={`/products/${p.slug}`} className="hover:text-leather-600">{name}</Link></h3>
        {warranty && <p className="mt-1.5 flex items-center gap-1 text-[11px] text-leather-600"><ShieldCheck className="size-3.5 text-amber-600" /> {warranty}</p>}
      </div>
      <div className="mt-auto p-4 pt-0">
        <div className="mb-3 flex items-baseline gap-2 border-t border-leather-100 pt-2">
          <span className="text-base font-black">{formatMoney(p.price, locale)}</span>
          {pct > 0 && <span className="text-xs text-leather-400 line-through">{formatMoney(p.compareAtPrice!, locale)}</span>}
        </div>
        <Link href={`/products/${p.slug}`} aria-disabled={out} className={out ? "flex w-full items-center justify-center gap-2 rounded-xl bg-leather-100 py-2.5 text-sm font-bold text-leather-400" : "btn-primary w-full"}>
          {out ? <Ban className="size-4" /> : <Eye className="size-4 text-amber-300" />}
          {out ? t.outOfStockBtn : t.chooseVariant}
        </Link>
      </div>
    </article>
  );
}
