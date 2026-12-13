"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ShoppingBag, X, Minus, Plus, Trash2, Briefcase } from "lucide-react";
import { cartCount, cartSubtotal, useCart } from "./cart-store";
import { formatMoney, getDict, type Locale } from "@/lib/i18n";

function useHydrated() {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}

export function CartButton({ locale }: { locale: Locale }) {
  const items = useCart((s) => s.items);
  const setOpen = useCart((s) => s.setOpen);
  const hydrated = useHydrated();
  const t = getDict(locale);
  return (
    <button
      onClick={() => setOpen(true)}
      className="leather-tan relative flex items-center gap-2 rounded-xl border border-leather-700 p-2 text-sm font-bold text-white shadow-md sm:px-3.5 sm:py-2"
      aria-label={t.cart}
    >
      <ShoppingBag className="size-5 text-amber-300" />
      <span className="hidden sm:inline">{t.cart}</span>
      <span className="flex size-5 items-center justify-center rounded-full bg-amber-400 text-xs font-black text-leather-950">
        {hydrated ? cartCount(items) : 0}
      </span>
    </button>
  );
}

export function CartDrawer({ locale }: { locale: Locale }) {
  const { items, open, setOpen, setQty, remove } = useCart();
  const hydrated = useHydrated();
  const t = getDict(locale);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);

  if (!hydrated || !open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-leather-950/70 backdrop-blur-sm" onClick={() => setOpen(false)} role="dialog" aria-modal="true" aria-label={t.cartTitle}>
      <div className="flex h-full w-full max-w-md flex-col bg-leather-50 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="leather-dark flex items-center justify-between p-4 text-white">
          <h2 className="flex items-center gap-2 font-extrabold"><ShoppingBag className="size-5 text-amber-400" /> {t.cartTitle}</h2>
          <button onClick={() => setOpen(false)} className="flex size-8 items-center justify-center rounded-full bg-white/10 hover:bg-white/20" aria-label="Close">
            <X className="size-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-leather-300 bg-white py-10 text-center">
              <Briefcase className="mx-auto mb-2 size-8 text-leather-300" />
              <p className="text-sm font-bold text-leather-700">{t.cartEmpty}</p>
            </div>
          ) : (
            items.map((it) => (
              <div key={it.variantId} className="flex items-center gap-3 rounded-xl border border-leather-200 bg-white p-3 shadow-sm">
                <Image src={it.image} alt="" width={56} height={56} className="size-14 shrink-0 rounded-lg border border-leather-200 object-cover" />
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${it.productSlug}`} onClick={() => setOpen(false)} className="block truncate text-sm font-bold text-leather-950">{it.name}</Link>
                  <p className="text-[11px] text-leather-600">{t.color}: {it.color} | {t.size}: {it.size}</p>
                  <p className="mt-0.5 text-xs font-extrabold text-leather-800">{formatMoney(it.price, locale)}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <div className="flex items-center gap-1 rounded-lg border border-leather-200 bg-leather-50 px-1 py-0.5">
                    <button onClick={() => setQty(it.variantId, it.qty - 1)} className="rounded p-1 hover:bg-leather-200" aria-label="-"><Minus className="size-3" /></button>
                    <span className="w-5 text-center text-xs font-black">{it.qty}</span>
                    <button onClick={() => setQty(it.variantId, it.qty + 1)} disabled={it.qty >= it.maxQty} className="rounded p-1 hover:bg-leather-200 disabled:opacity-30" aria-label="+"><Plus className="size-3" /></button>
                  </div>
                  <button onClick={() => remove(it.variantId)} className="text-red-600" aria-label="Remove"><Trash2 className="size-3.5" /></button>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="space-y-3 border-t border-leather-200 bg-white p-4">
            <div className="flex justify-between text-sm font-bold">
              <span>{t.subtotal}:</span>
              <span>{formatMoney(cartSubtotal(items), locale)}</span>
            </div>
            <p className="text-[11px] text-leather-600">{t.deliveryCalcNote}</p>
            <Link href="/checkout" onClick={() => setOpen(false)} className="btn-primary w-full py-3">
              {t.checkoutBtn}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
