"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/types/cart";
import { clampToOrderStep, lineTotal, withVat } from "@/lib/price";

interface CartState {
  items: CartItem[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;

  addItem: (item: Omit<CartItem, "qty">, qty?: number) => void;
  removeItem: (productId: number) => void;
  setQty: (productId: number, qty: number) => void;
  incrementStep: (productId: number) => void;
  decrementStep: (productId: number) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),

      addItem: (item, qty) => {
        const clamped = clampToOrderStep(qty ?? item.minOrderQty, {
          minOrderQty: item.minOrderQty,
          orderStep: item.orderStep,
        });

        set((state) => {
          const existing = state.items.find((i) => i.productId === item.productId);
          if (existing) {
            const nextQty = clampToOrderStep(existing.qty + clamped, {
              minOrderQty: item.minOrderQty,
              orderStep: item.orderStep,
            });
            return {
              items: state.items.map((i) =>
                i.productId === item.productId ? { ...i, qty: nextQty } : i
              ),
            };
          }
          return { items: [...state.items, { ...item, qty: clamped }] };
        });
      },

      removeItem: (productId) => {
        set((state) => ({ items: state.items.filter((i) => i.productId !== productId) }));
      },

      setQty: (productId, qty) => {
        set((state) => ({
          items: state.items.map((i) => {
            if (i.productId !== productId) return i;
            const clamped = clampToOrderStep(qty, { minOrderQty: i.minOrderQty, orderStep: i.orderStep });
            return { ...i, qty: clamped };
          }),
        }));
      },

      incrementStep: (productId) => {
        const item = get().items.find((i) => i.productId === productId);
        if (!item) return;
        get().setQty(productId, item.qty + item.orderStep);
      },

      decrementStep: (productId) => {
        const item = get().items.find((i) => i.productId === productId);
        if (!item) return;
        const next = item.qty - item.orderStep;
        if (next < item.minOrderQty) return; // minimumun altına inemez, kaldırmak için removeItem
        get().setQty(productId, next);
      },

      clear: () => set({ items: [] }),
    }),
    {
      name: "agora-sepet",
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);

// ---------------------------------------------------------------------------
// Türetilmiş değerler — store'da tutulmaz, her zaman items'tan hesaplanır.
// ---------------------------------------------------------------------------

export function selectItemCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.qty, 0);
}

export function selectSubtotalExclVat(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + lineTotal(i.unitPriceExclVat, i.qty), 0);
}

export function selectSubtotalInclVat(items: CartItem[]): number {
  return items.reduce(
    (sum, i) => sum + lineTotal(withVat(i.unitPriceExclVat, i.vatRate), i.qty),
    0
  );
}
