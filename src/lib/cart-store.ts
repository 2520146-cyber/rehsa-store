"use client";
/* Client-side cart + wishlist state (zustand, localStorage-persisted).
   NOTE: totals are ALWAYS re-computed server-side by /api/quote — this store
   holds only the line items (sku/variant/qty), never prices. */
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = { sku: string; variant: string; qty: number };

type CartStore = {
  lines: CartLine[];
  coupon: string | null;
  drawerOpen: boolean;
  wish: string[];
  add: (sku: string, variant: string, qty?: number, stock?: number) => void;
  remove: (sku: string, variant: string) => void;
  setQty: (sku: string, variant: string, qty: number, stock?: number) => void;
  clear: () => void;
  setCoupon: (code: string | null) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleWish: (sku: string) => boolean;
  hasWish: (sku: string) => boolean;
};

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      lines: [],
      coupon: null,
      drawerOpen: false,
      wish: [],
      add: (sku, variant, qty = 1, stock = 99) => {
        const ex = get().lines.find((l) => l.sku === sku && l.variant === variant);
        if (ex) {
          set({
            lines: get().lines.map((l) =>
              l === ex ? { ...l, qty: Math.min(stock, l.qty + qty) } : l
            ),
          });
        } else {
          set({ lines: [...get().lines, { sku, variant, qty: Math.min(stock, qty) }] });
        }
        set({ drawerOpen: true });
      },
      remove: (sku, variant) => set({ lines: get().lines.filter((l) => !(l.sku === sku && l.variant === variant)) }),
      setQty: (sku, variant, qty, stock = 99) =>
        set({
          lines: get().lines.map((l) =>
            l.sku === sku && l.variant === variant ? { ...l, qty: Math.max(1, Math.min(stock, Math.floor(qty))) } : l
          ),
        }),
      clear: () => set({ lines: [], coupon: null }),
      setCoupon: (code) => set({ coupon: code }),
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),
      toggleWish: (sku) => {
        const has = get().wish.includes(sku);
        set({ wish: has ? get().wish.filter((s) => s !== sku) : [...get().wish, sku] });
        return !has;
      },
      hasWish: (sku) => get().wish.includes(sku),
    }),
    {
      name: "rehsa-cart",
      partialize: (s) => ({ lines: s.lines, coupon: s.coupon, wish: s.wish }),
    }
  )
);
