import Link from "next/link";
import { Briefcase, Barcode, Truck, Boxes, Tags, Calculator, BarChart3, Settings, LogOut, Store } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { db } from "@/lib/db";
import { getLocale } from "@/lib/locale";
import { getDict } from "@/lib/i18n";
import { LangSwitcher } from "@/components/lang-switcher";
import { logoutAction } from "../actions";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const [session, locale, packingCount] = await Promise.all([
    requireStaff(),
    getLocale(),
    db.order.count({ where: { status: "PACKING" } }),
  ]);
  const t = getDict(locale).admin;

  const NAV = [
    { href: "/admin", label: t.nav.orders, icon: Barcode },
    { href: "/admin/orders", label: t.nav.history, icon: Truck },
    { href: "/admin/products", label: t.nav.products, icon: Boxes },
    { href: "/admin/discounts", label: t.nav.discounts, icon: Tags },
    { href: "/admin/accounting", label: t.nav.accounting, icon: Calculator },
    { href: "/admin/analytics", label: t.nav.analytics, icon: BarChart3 },
    { href: "/admin/settings", label: t.nav.settings, icon: Settings },
  ];

  return (
    <div className="min-h-screen">
      <header className="no-print leather-dark sticky top-0 z-40 border-b border-leather-800 text-white shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="stitch flex size-9 items-center justify-center rounded-xl text-amber-400">
              <Briefcase className="size-4" />
            </span>
            <div>
              <p className="text-sm font-black leading-none" dir="ltr">Kurd<span className="text-amber-400">Leather</span> ERP</p>
              <p className="mt-0.5 text-[11px] text-leather-300">{session.name} ({session.role})</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LangSwitcher locale={locale} dark />
            <Link href="/" className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 text-xs font-bold hover:bg-white/20">
              <Store className="size-3.5 text-amber-300" /> {t.store}
            </Link>
            <form action={logoutAction}>
              <button className="inline-flex items-center gap-1.5 rounded-xl bg-red-500/20 px-3 py-1.5 text-xs font-bold text-red-200 hover:bg-red-500/30">
                <LogOut className="size-3.5" /> {t.logout}
              </button>
            </form>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1.5 overflow-x-auto border-t border-leather-800/80 px-4 py-2 sm:px-6 lg:px-8">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white/5 px-3 py-1.5 text-xs font-bold text-leather-100 hover:bg-white/15">
              <n.icon className="size-3.5 text-amber-300" />
              {n.label}
              {n.href === "/admin" && packingCount > 0 && (
                <span className="rounded-full bg-amber-400 px-1.5 py-0.5 text-[10px] font-black text-leather-950">{packingCount}</span>
              )}
            </Link>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
