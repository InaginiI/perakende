"use client";

import { useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCartStore } from "@/store/cart";
import type { ProductCardData } from "@/types/product";

/**
 * Kart üzerindeki hızlı "Sepete Ekle" — minimum sipariş adediyle ekler.
 * Adet ayarlamak isteyen kullanıcı ürün detayına gider (tam qty-stepper orada).
 */
export function AddToCart({ product, size = "sm" }: { product: ProductCardData; size?: "sm" | "lg" }) {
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
      product.minOrderQty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  }

  return (
    <Button
      type="button"
      onClick={handleAdd}
      disabled={outOfStock}
      size={size === "lg" ? "xl" : "default"}
      className="w-full"
    >
      {outOfStock ? (
        "Stokta Yok"
      ) : added ? (
        <>
          <Check /> Eklendi
        </>
      ) : (
        <>
          <ShoppingCart /> Sepete Ekle
        </>
      )}
    </Button>
  );
}
