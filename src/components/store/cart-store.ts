"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  variantId: string;
  productSlug: string;
  name: string;
  color: string;
  size: string;
  price: number; // display only — server recalculates
  image: string;
  qty: number;
  maxQty: number;
};

type CartState = {
  items: CartItem[];
  open: boolean;
  setOpen: (o: boolean) => void;
  add: (item: Omit<CartItem, "qty">) => boolean;
  setQty: (variantId: string, qty: number) => void;
  remove: (variantId: string) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      open: false,
      setOpen: (open) => set({ open }),
      add: (item) => {
        const existing = get().items.find((i) => i.variantId === item.variantId);
        const nextQty = (existing?.qty ?? 0) + 1;
        if (nextQty > item.maxQty) return false;
        set({
          items: existing
            ? get().items.map((i) => (i.variantId === item.variantId ? { ...i, qty: nextQty, maxQty: item.maxQty } : i))
            : [...get().items, { ...item, qty: 1 }],
        });
        return true;
      },
      setQty: (variantId, qty) =>
        set({
          items: get()
            .items.map((i) => (i.variantId === variantId ? { ...i, qty: Math.min(qty, i.maxQty) } : i))
            .filter((i) => i.qty > 0),
        }),
      remove: (variantId) => set({ items: get().items.filter((i) => i.variantId !== variantId) }),
      clear: () => set({ items: [] }),
    }),
    { name: "kl-cart", partialize: (s) => ({ items: s.items }) },
  ),
);

export const cartCount = (items: CartItem[]) => items.reduce((s, i) => s + i.qty, 0);
export const cartSubtotal = (items: CartItem[]) => items.reduce((s, i) => s + i.qty * i.price, 0);
