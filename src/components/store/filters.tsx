"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";
import { getDict, type Locale } from "@/lib/i18n";

export function Filters({
  locale,
  categories,
  colors,
}: {
  locale: Locale;
  categories: { slug: string; name: string }[];
  colors: { colorName: string; colorHex: string }[];
}) {
  const t = getDict(locale);
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(sp.get("q") ?? "");

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(sp.toString());
    if (value && value !== "all") next.set(key, value);
    else next.delete(key);
    start(() => router.replace(`${pathname}?${next.toString()}#catalog`, { scroll: false }));
  };

  useEffect(() => {
    if ((sp.get("q") ?? "") === q) return;
    const timer = setTimeout(() => set("q", q.trim()), 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const sel = "w-full rounded-xl border border-leather-200 bg-leather-50 p-2.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-leather-600";

  return (
    <section id="catalog" className={`card mb-8 scroll-mt-24 p-4 sm:p-6 ${pending ? "opacity-70" : ""}`}>
      <div className="flex flex-col justify-between gap-4 border-b border-leather-100 pb-4 md:flex-row md:items-center">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-leather-900"><SlidersHorizontal className="size-5 text-leather-600" /> {t.filterTitle}</h2>
          <p className="mt-0.5 text-xs text-leather-600">{t.filterSub}</p>
        </div>
        <div className="relative w-full md:w-80">
          <input value={q} onChange={(e) => setQ(e.target.value)} type="search" aria-label={t.searchPlaceholder} placeholder={t.searchPlaceholder} className="w-full rounded-xl border border-leather-200 bg-leather-50 py-2.5 pe-4 ps-10 text-sm outline-none focus:bg-white focus:ring-2 focus:ring-leather-600" />
          <Search className="absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-leather-400" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-2 lg:grid-cols-5">
        <label>
          <span className="label">{t.category}</span>
          <select className={sel} value={sp.get("category") ?? "all"} onChange={(e) => set("category", e.target.value)}>
            <option value="all">{t.allProducts}</option>
            {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
          </select>
        </label>
        <label>
          <span className="label">{t.color}</span>
          <select className={sel} value={sp.get("color") ?? "all"} onChange={(e) => set("color", e.target.value)}>
            <option value="all">{t.allColors}</option>
            {colors.map((c) => <option key={c.colorName} value={c.colorName}>{c.colorName}</option>)}
          </select>
        </label>
        <label>
          <span className="label">{t.material}</span>
          <select className={sel} value={sp.get("material") ?? "all"} onChange={(e) => set("material", e.target.value)}>
            <option value="all">{t.allMaterials}</option>
            {Object.entries(t.materials).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </label>
        <label>
          <span className="label">{t.special}</span>
          <select className={sel} value={sp.get("special") ?? "all"} onChange={(e) => set("special", e.target.value)}>
            <option value="all">{t.all}</option>
            <option value="instock">{t.inStockOnly}</option>
            <option value="video">{t.hasVideo}</option>
            <option value="discount">{t.discounts}</option>
          </select>
        </label>
        <div className="flex items-end">
          <button onClick={() => { setQ(""); start(() => router.replace(`${pathname}#catalog`, { scroll: false })); }} className="btn-ghost w-full py-2.5">
            <RotateCcw className="size-3.5" /> {t.resetFilters}
          </button>
        </div>
      </div>
    </section>
  );
}
