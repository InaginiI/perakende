import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import type { ProductCardData } from "@/types/product";
import { PriceDisplay } from "./price-display";
import { StockBadge } from "./stock-badge";
import { ProductBadge } from "./product-badge";
import { AddToCart } from "./add-to-cart";
import { UNIT_LABELS } from "@/lib/constants";

/**
 * Liste görünümü — toptancı için grid kadar önemli: yan yana SKU, koli
 * adedi, birim fiyat ve stok karşılaştırması yapılabilir (bkz. plan).
 */
export function ProductListRow({ product }: { product: ProductCardData }) {
  const hasDiscount = Boolean(product.listPrice && product.listPrice > product.price);

  return (
    <div className="bg-surface shadow-card hover:shadow-card-hover border-line flex gap-4 rounded-2xl border p-3 transition-shadow sm:items-center">
      <Link
        href={`/urun/${product.slug}`}
        className="bg-sand relative block size-24 shrink-0 overflow-hidden rounded-xl sm:size-28"
      >
        <ProductBadge hasDiscount={hasDiscount} isNew={product.isNew} isBestseller={product.isBestseller} />
        {product.thumbnail ? (
          <Image src={product.thumbnail} alt={product.title} fill sizes="112px" className="object-cover" />
        ) : (
          <div className="text-muted-foreground flex h-full items-center justify-center">
            <ImageOff className="size-6 opacity-40" />
          </div>
        )}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="min-w-0">
          <p className="text-muted-foreground text-xs">
            {product.sku} · Koli: {product.unitsPerCase.toLocaleString("tr-TR")} {UNIT_LABELS["adet"]}
          </p>
          <Link href={`/urun/${product.slug}`} className="line-clamp-2 text-sm font-medium hover:underline">
            {product.title}
          </Link>
          <StockBadge status={product.stockStatus} className="mt-1" />
        </div>

        <div className="flex shrink-0 items-end justify-between gap-4 sm:flex-col sm:items-end">
          <PriceDisplay
            price={product.price}
            listPrice={product.listPrice}
            vatRate={product.vatRate}
            unit={product.unit}
            unitsPerCase={product.unitsPerCase}
          />
          <div className="w-36">
            <AddToCart product={product} />
          </div>
        </div>
      </div>
    </div>
  );
}
