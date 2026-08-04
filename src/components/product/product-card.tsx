import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import type { ProductCardData } from "@/types/product";
import { PriceDisplay } from "./price-display";
import { StockBadge } from "./stock-badge";
import { ProductBadge } from "./product-badge";
import { AddToCart } from "./add-to-cart";
import { UNIT_LABELS } from "@/lib/constants";

export function ProductCard({ product }: { product: ProductCardData }) {
  const hasDiscount = Boolean(product.listPrice && product.listPrice > product.price);

  return (
    <div className="group bg-surface shadow-card hover:shadow-card-hover border-line flex flex-col rounded-2xl border transition-shadow">
      <Link href={`/urun/${product.slug}`} className="bg-sand relative block aspect-square overflow-hidden rounded-t-2xl">
        <ProductBadge hasDiscount={hasDiscount} isNew={product.isNew} isBestseller={product.isBestseller} />
        {product.thumbnail ? (
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            sizes="(min-width: 1024px) 20vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="text-muted-foreground flex h-full items-center justify-center">
            <ImageOff className="size-8 opacity-40" />
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-3">
        <p className="text-muted-foreground truncate text-xs">
          {product.sku} · Koli: {product.unitsPerCase.toLocaleString("tr-TR")} {UNIT_LABELS["adet"]}
        </p>
        <Link href={`/urun/${product.slug}`} className="line-clamp-2 min-h-[2.5rem] text-sm font-medium hover:underline">
          {product.title}
        </Link>
        <PriceDisplay
          price={product.price}
          listPrice={product.listPrice}
          vatRate={product.vatRate}
          unit={product.unit}
          unitsPerCase={product.unitsPerCase}
        />
        <StockBadge status={product.stockStatus} />
        <div className="mt-auto pt-1">
          <AddToCart product={product} />
        </div>
      </div>
    </div>
  );
}
