"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { selectItemCount, selectSubtotalExclVat, selectSubtotalInclVat, useCartStore } from "@/store/cart";
import { formatPrice, remainingForFreeShipping } from "@/lib/price";
import { UNIT_LABELS } from "@/lib/constants";

export function CartButton() {
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const count = hasHydrated ? selectItemCount(items) : 0;

  return (
    <Sheet>
      <SheetTrigger
        aria-label="Sepeti aç"
        className="hover:bg-sand relative flex size-9 items-center justify-center rounded-lg"
      >
        <ShoppingCart className="size-5" />
        {count > 0 && (
          <span className="bg-terracotta text-terracotta-foreground absolute -top-1 -right-1 flex size-4.5 items-center justify-center rounded-full text-[10px] font-semibold">
            {count > 99 ? "99+" : count}
          </span>
        )}
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <CartDrawerBody />
      </SheetContent>
    </Sheet>
  );
}

function CartDrawerBody() {
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const incrementStep = useCartStore((s) => s.incrementStep);
  const decrementStep = useCartStore((s) => s.decrementStep);

  const subtotalExclVat = selectSubtotalExclVat(items);
  const subtotalInclVat = selectSubtotalInclVat(items);
  const freeShippingThreshold = 150000; // fallback; sepet sayfasında site_settings'ten okunur
  const remaining = remainingForFreeShipping(subtotalExclVat, freeShippingThreshold);

  return (
    <>
      <SheetHeader className="border-line border-b">
        <SheetTitle>Sepetim {items.length > 0 && `(${items.length} ürün)`}</SheetTitle>
      </SheetHeader>

      {items.length === 0 ? (
        <div className="text-muted-foreground flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
          <ShoppingCart className="size-10 opacity-40" />
          <p className="text-sm">Sepetiniz boş.</p>
          <SheetClose>
            <Button variant="outline" size="sm" render={<Link href="/kategori" />}>
              Ürünlere göz at
            </Button>
          </SheetClose>
        </div>
      ) : (
        <>
          <div className="flex-1 space-y-4 overflow-y-auto px-4">
            {remaining > 0 ? (
              <p className="bg-sand text-muted-foreground rounded-xl px-3 py-2 text-xs">
                Kargonun bedava olmasına <strong className="text-ink">{formatPrice(remaining)}</strong> kaldı.
              </p>
            ) : (
              <p className="bg-primary-50 text-primary-700 rounded-xl px-3 py-2 text-xs font-medium">
                Kargo bedava sınırına ulaştınız 🎉
              </p>
            )}

            {items.map((item) => (
              <div key={item.productId} className="border-line flex gap-3 border-b pb-4 last:border-0">
                <div className="bg-sand relative size-16 shrink-0 overflow-hidden rounded-xl">
                  {item.thumbnail && (
                    <Image src={item.thumbnail} alt="" fill sizes="64px" className="object-cover" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/urun/${item.slug}`} className="line-clamp-2 text-sm font-medium hover:underline">
                    {item.title}
                  </Link>
                  <p className="text-muted-foreground mt-0.5 text-xs">
                    {formatPrice(item.unitPriceExclVat)} / {UNIT_LABELS[item.unit] ?? item.unit}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="border-line flex items-center rounded-lg border">
                      <button
                        type="button"
                        onClick={() => decrementStep(item.productId)}
                        className="hover:bg-sand flex size-7 items-center justify-center disabled:opacity-30"
                        disabled={item.qty <= item.minOrderQty}
                        aria-label="Azalt"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-10 text-center text-sm font-medium">{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => incrementStep(item.productId)}
                        className="hover:bg-sand flex size-7 items-center justify-center"
                        aria-label="Artır"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="text-muted-foreground hover:text-destructive p-1"
                      aria-label="Sepetten çıkar"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <SheetFooter className="border-line border-t">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Ara toplam (KDV hariç)</span>
              <span className="font-medium">{formatPrice(subtotalExclVat)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Genel toplam (KDV dahil)</span>
              <span className="font-semibold">{formatPrice(subtotalInclVat)}</span>
            </div>
            <SheetClose>
              <Button className="mt-2 w-full" size="lg" render={<Link href="/sepet" />}>
                Sepete Git
              </Button>
            </SheetClose>
          </SheetFooter>
        </>
      )}
    </>
  );
}
