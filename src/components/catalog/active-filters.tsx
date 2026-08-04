import Link from "next/link";
import { X } from "lucide-react";
import { activeFilterChips, filtersToSearchParams, type CatalogFilters } from "@/lib/filters";

interface ActiveFiltersProps {
  basePath: string;
  filters: CatalogFilters;
  brandLabels: Record<string, string>;
}

export function ActiveFilters({ basePath, filters, brandLabels }: ActiveFiltersProps) {
  const chips = activeFilterChips(filters, brandLabels, {});
  if (chips.length === 0) return null;

  const clearAllHref = (() => {
    const cleared: CatalogFilters = {
      ...filters,
      brands: [],
      stock: [],
      priceMin: undefined,
      priceMax: undefined,
      attrs: {},
      page: 1,
    };
    const qs = filtersToSearchParams(cleared).toString();
    return qs ? `${basePath}?${qs}` : basePath;
  })();

  return (
    <div className="flex flex-wrap items-center gap-2">
      {chips.map((chip) => {
        const qs = filtersToSearchParams(chip.clear).toString();
        const href = qs ? `${basePath}?${qs}` : basePath;
        return (
          <Link
            key={chip.key}
            href={href}
            className="bg-sand hover:bg-primary-100 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium"
          >
            {chip.label}
            <X className="size-3" />
          </Link>
        );
      })}
      <Link href={clearAllHref} className="text-primary-700 px-2 py-1.5 text-xs font-medium hover:underline">
        Tümünü temizle
      </Link>
    </div>
  );
}
