import Link from "next/link";
import { Briefcase, Award, Truck, Camera, MessageCircle, Music2 } from "lucide-react";
import { db } from "@/lib/db";
import { getLocale } from "@/lib/locale";
import { getDict, pickLang } from "@/lib/i18n";
import { LangSwitcher } from "@/components/lang-switcher";
import { CartButton, CartDrawer } from "@/components/store/cart";
import { Pixels } from "@/components/store/pixels";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [locale, categories] = await Promise.all([getLocale(), db.category.findMany({ orderBy: { sort: "asc" } })]);
  const t = getDict(locale);
  const wa = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

  return (
    <>
      <div className="leather-dark border-b border-leather-700/50 px-4 py-2.5 text-center text-xs font-medium text-leather-100 sm:text-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-1">
          <span className="inline-flex items-center gap-1.5"><Award className="size-4 text-amber-400" /> {t.promo1}</span>
          <span className="inline-flex items-center gap-1.5"><Truck className="size-4 text-amber-400" /> {t.promo2}</span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-leather-200 bg-leather-50/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:h-20 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="KurdLeather">
            <span className="leather-dark stitch flex size-10 shrink-0 items-center justify-center rounded-xl text-amber-400 shadow-md sm:size-11">
              <Briefcase className="size-5" />
            </span>
            <span>
              <span className="block text-lg font-black leading-none tracking-tight text-leather-900 sm:text-2xl" dir="ltr">
                Kurd<span className="text-leather-600">Leather</span>
              </span>
              <span className="mt-0.5 hidden text-[11px] font-semibold text-leather-600 sm:block">{t.tagline}</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 xl:flex" aria-label={t.category}>
            {categories.map((c) => (
              <Link key={c.id} href={`/?category=${c.slug}#catalog`} className="rounded-lg px-3 py-1.5 text-xs font-bold text-leather-800 transition hover:bg-leather-100">
                {pickLang(locale, c.name, c.nameAr, c.nameEn)}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LangSwitcher locale={locale} />
            <CartButton locale={locale} />
          </div>
        </div>
      </header>

      {children}

      <footer className="leather-dark mt-16 border-t-4 border-amber-500/60 px-4 py-10 text-leather-200">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 text-sm md:grid-cols-3">
          <div>
            <h2 className="mb-2 text-xl font-black text-white" dir="ltr">Kurd<span className="text-amber-400">Leather</span></h2>
            <p className="leading-relaxed text-leather-300">{t.footerDesc}</p>
          </div>
          <div>
            <h3 className="mb-2 font-bold text-amber-300">{t.info}</h3>
            <ul className="space-y-1.5">
              <li><Link href="/size-guide" className="hover:text-white">{t.sizeGuide}</Link></li>
              <li><Link href="/policies" className="hover:text-white">{t.policies}</Link></li>
              <li><Link href="/order" className="hover:text-white">{t.trackOrder}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="mb-2 font-bold text-amber-300">{t.contact}</h3>
            <div className="flex gap-3 text-amber-300">
              {process.env.NEXT_PUBLIC_INSTAGRAM_URL && (
                <a href={process.env.NEXT_PUBLIC_INSTAGRAM_URL} target="_blank" rel="noopener" aria-label="Instagram" className="flex size-9 items-center justify-center rounded-lg border border-leather-600 bg-white/10"><Camera className="size-5" /></a>
              )}
              {wa && (
                <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener" aria-label="WhatsApp" className="flex size-9 items-center justify-center rounded-lg border border-leather-600 bg-white/10"><MessageCircle className="size-5" /></a>
              )}
              {process.env.NEXT_PUBLIC_TIKTOK_URL && (
                <a href={process.env.NEXT_PUBLIC_TIKTOK_URL} target="_blank" rel="noopener" aria-label="TikTok" className="flex size-9 items-center justify-center rounded-lg border border-leather-600 bg-white/10"><Music2 className="size-5" /></a>
              )}
            </div>
          </div>
        </div>
        <p className="mx-auto mt-8 max-w-7xl border-t border-leather-800 pt-4 text-center text-xs text-leather-400">© {new Date().getFullYear()} KurdLeather</p>
      </footer>

      <CartDrawer locale={locale} />
      <Pixels />
    </>
  );
}
