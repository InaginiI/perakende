import Link from "next/link";
import { Check } from "lucide-react";
import type { CatalogFilters } from "@/lib/filters";
import { filtersToSearchParams, toggleValue } from "@/lib/filters";
import type { FacetCount } from "@/db/queries/products";
import { STOCK_STATUS_LABELS } from "@/lib/constants";

interface FilterSidebarProps {
  basePath: string;
  filters: CatalogFilters;
  brandFacets: FacetCount[];
  stockFacets: FacetCount[];
}

function hrefFor(basePath: string, filters: CatalogFilters, change: Partial<CatalogFilters>) {
  const next: CatalogFilters = { ...filters, ...change, page: 1 };
  const qs = filtersToSearchParams(next).toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

/**
 * Sunucu bileşeni — filtreler düz <Link>/<form method="get"> ile çalışır,
 * JS gerekmez. "Sıfır sonuç veren filtreye tıklanamaz" kuralı: facet'te
 * bulunmayan (count=0) seçenekler hiç render edilmez.
 */
export function FilterSidebar({ basePath, filters, brandFacets, stockFacets }: FilterSidebarProps) {
  return (
    <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:self-start">
      {brandFacets.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold">Marka</h3>
          <ul className="flex flex-col gap-1">
            {brandFacets.map((facet) => {
              const active = filters.brands.includes(facet.value);
              return (
                <li key={facet.value}>
                  <Link
                    href={hrefFor(basePath, filters, { brands: toggleValue(filters.brands, facet.value) })}
                    className="hover:bg-sand flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={
                          active
                            ? "bg-primary border-primary flex size-4 items-center justify-center rounded border"
                            : "border-line flex size-4 items-center justify-center rounded border"
                        }
                      >
                        {active && <Check className="text-primary-foreground size-3" />}
                      </span>
                      {facet.label}
                    </span>
                    <span className="text-muted-foreground text-xs">{facet.count}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {stockFacets.length > 0 && (
        <div>
          <h3 className="mb-2 text-sm font-semibold">Stok Durumu</h3>
          <ul className="flex flex-col gap-1">
            {stockFacets.map((facet) => {
              const active = filters.stock.includes(facet.value);
              return (
                <li key={facet.value}>
                  <Link
                    href={hrefFor(basePath, filters, { stock: toggleValue(filters.stock, facet.value) })}
                    className="hover:bg-sand flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-sm"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={
                          active
                            ? "bg-primary border-primary flex size-4 items-center justify-center rounded border"
                            : "border-line flex size-4 items-center justify-center rounded border"
                        }
                      >
                        {active && <Check className="text-primary-foreground size-3" />}
                      </span>
                      {STOCK_STATUS_LABELS[facet.value] ?? facet.value}
                    </span>
                    <span className="text-muted-foreground text-xs">{facet.count}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div>
        <h3 className="mb-2 text-sm font-semibold">Fiyat Aralığı (KDV hariç)</h3>
        <form method="get" action={basePath} className="flex items-center gap-2">
          {filters.brands.length > 0 && <input type="hidden" name="marka" value={filters.brands.join(",")} />}
          {filters.stock.length > 0 && <input type="hidden" name="stok" value={filters.stock.join(",")} />}
          {filters.sort !== "onerilen" && <input type="hidden" name="sirala" value={filters.sort} />}
          {filters.view === "list" && <input type="hidden" name="gorunum" value="liste" />}
          <input
            type="number"
            name="fiyatMin"
            min={0}
            placeholder="Min ₺"
            defaultValue={filters.priceMin !== undefined ? Math.round(filters.priceMin / 100) : undefined}
            className="border-line h-9 w-full min-w-0 rounded-lg border px-2 text-sm outline-none"
          />
          <span className="text-muted-foreground">–</span>
          <input
            type="number"
            name="fiyatMax"
            min={0}
            placeholder="Max ₺"
            defaultValue={filters.priceMax !== undefined ? Math.round(filters.priceMax / 100) : undefined}
            className="border-line h-9 w-full min-w-0 rounded-lg border px-2 text-sm outline-none"
          />
          <button type="submit" className="bg-primary text-primary-foreground hover:bg-primary/85 h-9 shrink-0 rounded-lg px-3 text-sm font-medium">
            Uygula
          </button>
        </form>
      </div>
    </aside>
  );
}
