import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ProductCard } from "@/components/product/product-card";
import type { ProductCardData } from "@/types/product";

export function ProductRail({
  title,
  products,
  viewAllHref,
}: {
  title: string;
  products: ProductCardData[];
  viewAllHref?: string;
}) {
  if (products.length === 0) return null;

  return (
    <section>
      <div className="mb-4 flex items-end justify-between">
        <h2 className="font-heading text-xl font-bold sm:text-2xl">{title}</h2>
        {viewAllHref && (
          <Link href={viewAllHref} className="text-primary-700 flex items-center gap-1 text-sm font-medium hover:underline">
            Tümünü gör <ArrowRight className="size-3.5" />
          </Link>
        )}
      </div>
      <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
        {products.map((p) => (
          <div key={p.id} className="w-44 shrink-0 snap-start sm:w-auto">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
