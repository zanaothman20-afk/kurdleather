"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Play, ShieldCheck, ShoppingCart, Sparkles, Ruler } from "lucide-react";
import { toast } from "sonner";
import { discountPct } from "@/lib/format";
import { formatMoney, getDict, type Locale } from "@/lib/i18n";
import { useCart } from "./cart-store";

type ProductData = {
  slug: string; name: string; brand: string; price: number; compareAtPrice: number | null;
  materialLabel: string; description: string; careTips: string; dimensions: string; warranty: string; videoUrl: string | null;
  categoryName: string;
  images: { id: string; url: string }[];
  variants: { id: string; colorName: string; colorHex: string; size: string; stock: number }[];
};

export function ProductDetail({ product: p, locale }: { product: ProductData; locale: Locale }) {
  const t = getDict(locale);
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);

  const colors = useMemo(() => {
    const map = new Map<string, { name: string; hex: string; stock: number }>();
    for (const v of p.variants) {
      const cur = map.get(v.colorName);
      map.set(v.colorName, { name: v.colorName, hex: v.colorHex, stock: (cur?.stock ?? 0) + v.stock });
    }
    return [...map.values()];
  }, [p.variants]);

  const initialVariant = p.variants.find((v) => v.stock > 0) ?? p.variants[0];
  const [color, setColor] = useState(initialVariant?.colorName ?? "");
  const [size, setSize] = useState(initialVariant?.size ?? "");
  const [media, setMedia] = useState<{ type: "image" | "video"; url: string }>({
    type: "image",
    url: p.images[0]?.url ?? "https://placehold.co/800x800/5e3920/f6efe6?text=KurdLeather",
  });

  const sizesForColor = useMemo(() => p.variants.filter((v) => v.colorName === color), [p.variants, color]);
  const selected = sizesForColor.find((v) => v.size === size) ?? sizesForColor[0];
  const pct = discountPct(p.price, p.compareAtPrice);

  function pickColor(name: string) {
    setColor(name);
    const matches = p.variants.filter((v) => v.colorName === name);
    const keep = matches.find((v) => v.size === size && v.stock > 0) ?? matches.find((v) => v.stock > 0) ?? matches[0];
    if (keep) setSize(keep.size);
  }

  function onAdd() {
    if (!selected || selected.stock <= 0) {
      toast.error(t.variantOut);
      return;
    }
    const ok = add({
      variantId: selected.id,
      productSlug: p.slug,
      name: p.name,
      color: selected.colorName,
      size: selected.size,
      price: p.price,
      image: p.images[0]?.url ?? "",
      maxQty: selected.stock,
    });
    if (!ok) {
      toast.warning(t.leftInStock(selected.stock));
      return;
    }
    toast.success(`${p.name} (${selected.colorName} - ${selected.size}) — ${t.addedToCart}`);
    setOpen(true);
  }

  return (
    <div className="card overflow-hidden">
      <div className="leather-dark border-b border-leather-700 p-5 text-white">
        <span className="rounded-md bg-white/10 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-300">
          {p.brand} • {p.categoryName}
        </span>
        <h1 className="mt-1.5 text-xl font-black sm:text-2xl">{p.name}</h1>
      </div>

      <div className="grid grid-cols-1 gap-8 p-5 sm:p-8 lg:grid-cols-2">
        <div className="space-y-3">
          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border-2 border-leather-200 bg-leather-950">
            {media.type === "image" ? (
              <Image src={media.url} alt={p.name} fill sizes="(max-width:1024px) 100vw, 50vw" className="object-cover" priority />
            ) : (
              <video src={media.url} controls autoPlay loop muted playsInline className="size-full bg-black object-contain" />
            )}
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {p.images.map((im) => (
              <button
                key={im.id}
                onClick={() => setMedia({ type: "image", url: im.url })}
                className={`relative size-16 shrink-0 overflow-hidden rounded-xl border-2 transition ${media.type === "image" && media.url === im.url ? "border-leather-800" : "border-leather-200"}`}
              >
                <Image src={im.url} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
            {p.videoUrl && (
              <button
                onClick={() => setMedia({ type: "video", url: p.videoUrl! })}
                className={`leather-dark flex h-16 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border-2 text-amber-300 ${media.type === "video" ? "border-amber-400" : "border-leather-700"}`}
              >
                <Play className="size-4 fill-amber-300" />
                <span className="text-[10px] font-bold">{t.video}</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-5">
          <div className="space-y-4">
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-black text-leather-950">{formatMoney(p.price, locale)}</span>
              {pct > 0 && (
                <>
                  <span className="text-sm text-leather-400 line-through">{formatMoney(p.compareAtPrice!, locale)}</span>
                  <span className="rounded-lg bg-red-600 px-2 py-0.5 text-xs font-bold text-white">-{pct}%</span>
                </>
              )}
            </div>

            <div className="space-y-1.5 rounded-xl border border-leather-200 bg-leather-50 p-3.5 text-xs">
              <p><strong>{t.material}:</strong> {p.materialLabel}</p>
              {p.dimensions && <p><strong>{t.dimensions}:</strong> {p.dimensions}</p>}
              {p.warranty && <p className="flex items-center gap-1 font-bold text-emerald-700"><ShieldCheck className="size-4" /> {p.warranty}</p>}
            </div>

            <p className="text-sm leading-relaxed text-leather-800">{p.description}</p>

            <div>
              <p className="mb-2 text-xs font-extrabold">{t.color}: <span className="text-leather-600">{color}</span></p>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => pickColor(c.name)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${color === c.name ? "border-leather-800 bg-leather-200/70 text-leather-950" : "border-leather-200 bg-white text-leather-700"} ${c.stock === 0 ? "opacity-45" : ""}`}
                  >
                    <span className="size-3.5 rounded-full border border-black/20" style={{ backgroundColor: c.hex }} />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-xs font-extrabold">{t.size}: <span className="text-leather-600">{selected?.size}</span></p>
                <Link href="/size-guide" className="inline-flex items-center gap-1 text-[11px] font-bold text-leather-600 hover:underline"><Ruler className="size-3" /> {t.sizeGuide}</Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {sizesForColor.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    disabled={v.stock === 0}
                    onClick={() => setSize(v.size)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${selected?.id === v.id ? "leather-dark border-leather-900 text-amber-300" : "border-leather-200 bg-white text-leather-800"} disabled:cursor-not-allowed disabled:line-through disabled:opacity-40`}
                  >
                    {v.size}
                  </button>
                ))}
              </div>
              {selected && (
                <p className={`mt-2 text-xs font-bold ${selected.stock === 0 ? "text-red-600" : selected.stock <= 3 ? "text-amber-700" : "text-emerald-700"}`}>
                  {selected.stock === 0 ? t.variantOut : selected.stock <= 3 ? t.leftInStock(selected.stock) : `${t.inStock} (${selected.stock})`}
                </p>
              )}
            </div>

            {p.careTips && (
              <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-leather-800">
                <Sparkles className="mt-0.5 size-4 shrink-0 text-amber-600" />
                <span><strong>{t.careTips}:</strong> {p.careTips}</span>
              </p>
            )}
          </div>

          <button onClick={onAdd} disabled={!selected || selected.stock <= 0} className="btn-primary w-full py-3.5 text-base">
            <ShoppingCart className="size-5 text-amber-300" />
            {!selected || selected.stock <= 0 ? t.outOfStockBtn : t.addToCart}
          </button>
        </div>
      </div>
    </div>
  );
}
