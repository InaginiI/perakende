"use client";

import { useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QtyStepper } from "./qty-stepper";
import { useCartStore } from "@/store/cart";
import type { ProductCardData } from "@/types/product";
import { UNIT_LABELS } from "@/lib/constants";

/** Ürün detayında adet seçilebilen sepete ekleme — kart versiyonundan farklı olarak tam qty-stepper içerir. */
export function AddToCartDetail({ product }: { product: ProductCardData }) {
  const [qty, setQty] = useState(product.minOrderQty);
  const addItem = useCartStore((s) => s.addItem);
  const [added, setAdded] = useState(false);
  const outOfStock = product.stockStatus === "out";

  function handleAdd() {
    addItem(
      {
        productId: product.id,
        sku: product.sku,
        slug: product.slug,
        title: product.title,
        thumbnail: product.thumbnail,
        unit: product.unit,
        unitsPerCase: product.unitsPerCase,
        minOrderQty: product.minOrderQty,
        orderStep: product.orderStep,
        unitPriceExclVat: product.price,
        vatRate: product.vatRate,
      },
      qty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <QtyStepper
        value={qty}
        minOrderQty={product.minOrderQty}
        orderStep={product.orderStep}
        onChange={setQty}
        size="lg"
      />
      <span className="text-muted-foreground text-sm">{UNIT_LABELS[product.unit] ?? product.unit}</span>
      <Button type="button" size="xl" onClick={handleAdd} disabled={outOfStock} className="min-w-[180px] flex-1 sm:flex-none">
        {outOfStock ? "Stokta Yok" : added ? (
          <>
            <Check /> Sepete Eklendi
          </>
        ) : (
          <>
            <ShoppingCart /> Sepete Ekle
          </>
        )}
      </Button>
    </div>
  );
}
