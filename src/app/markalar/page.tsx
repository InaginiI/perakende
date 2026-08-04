import type { Metadata } from "next";
import Link from "next/link";
import { Tag } from "lucide-react";
import { getBrandsWithProductCounts } from "@/db/queries/brands";
import { CONTAINER_CLASS } from "@/lib/constants";

export const metadata: Metadata = { title: "Markalar" };
export const revalidate = 3600;

export default async function BrandsPage() {
  const brands = await getBrandsWithProductCounts();

  return (
    <div className={`${CONTAINER_CLASS} flex flex-col gap-6 py-8`}>
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">Markalar</h1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {brands.map((brand) => (
          <Link
            key={brand.slug}
            href={`/kategori?marka=${brand.slug}`}
            className="border-line bg-surface shadow-card hover:shadow-card-hover flex flex-col items-center gap-2 rounded-2xl border p-6 text-center transition-shadow"
          >
            <span className="bg-primary-50 text-primary-700 flex size-12 items-center justify-center rounded-full">
              <Tag className="size-5" />
            </span>
            <span className="text-sm font-semibold">{brand.name}</span>
            <span className="text-muted-foreground text-xs">{brand.count} ürün</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
