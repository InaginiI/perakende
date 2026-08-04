import type { Metadata } from "next";
import { Search } from "lucide-react";
import { getBrandFacets, getCatalogProducts, getStockFacets } from "@/db/queries/products";
import { filtersToSearchParams, parseCatalogFilters, type RawSearchParams } from "@/lib/filters";
import { CONTAINER_CLASS } from "@/lib/constants";
import { FilterSidebar } from "@/components/catalog/filter-sidebar";
import { ActiveFilters } from "@/components/catalog/active-filters";
import { SortSelect } from "@/components/catalog/sort-select";
import { ViewToggle } from "@/components/catalog/view-toggle";
import { Pagination } from "@/components/catalog/pagination";
import { EmptyState } from "@/components/catalog/empty-state";
import { ProductCard } from "@/components/product/product-card";
import { ProductListRow } from "@/components/product/product-list-row";

interface PageProps {
  searchParams: Promise<RawSearchParams>;
}

export function generateMetadata(): Metadata {
  return { title: "Arama Sonuçları" };
}

export default async function SearchPage({ searchParams }: PageProps) {
  const rawSearchParams = await searchParams;
  const filters = parseCatalogFilters(rawSearchParams);
  const q = filters.q?.trim() ?? "";
  const basePath = "/arama";

  if (!q) {
    return (
      <div className={`${CONTAINER_CLASS} flex flex-col items-center gap-3 py-20 text-center`}>
        <Search className="text-muted-foreground size-10 opacity-40" />
        <p className="font-medium">Ne aradığınızı yazın.</p>
        <p className="text-muted-foreground text-sm">Ürün adı, kategori veya SKU ile arayabilirsiniz.</p>
      </div>
    );
  }

  const queryOptions = { categoryIds: undefined, searchQuery: q, filters };
  const [{ items, totalCount }, brandFacets, stockFacets] = await Promise.all([
    getCatalogProducts(queryOptions),
    getBrandFacets(queryOptions),
    getStockFacets(queryOptions),
  ]);

  const brandLabels = Object.fromEntries(brandFacets.map((f) => [f.value, f.label]));
  const currentQueryString = filtersToSearchParams(filters).toString();

  return (
    <div className={`${CONTAINER_CLASS} flex flex-col gap-5 py-8`}>
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">
        &ldquo;{q}&rdquo; için sonuçlar <span className="text-muted-foreground text-lg font-normal">({totalCount})</span>
      </h1>

      <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
        <FilterSidebar basePath={basePath} filters={filters} brandFacets={brandFacets} stockFacets={stockFacets} />

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-muted-foreground text-sm">{totalCount.toLocaleString("tr-TR")} ürün</p>
            <div className="flex items-center gap-2">
              <SortSelect basePath={basePath} currentQuery={currentQueryString} value={filters.sort} />
              <ViewToggle basePath={basePath} filters={filters} />
            </div>
          </div>

          <ActiveFilters basePath={basePath} filters={filters} brandLabels={brandLabels} />

          {items.length === 0 ? (
            <EmptyState clearFiltersHref={`${basePath}?q=${encodeURIComponent(q)}`} />
          ) : filters.view === "grid" ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {items.map((p) => (
                <ProductListRow key={p.id} product={p} />
              ))}
            </div>
          )}

          <Pagination basePath={basePath} filters={filters} totalCount={totalCount} />
        </div>
      </div>
    </div>
  );
}
