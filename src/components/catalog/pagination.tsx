import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { filtersToSearchParams, type CatalogFilters } from "@/lib/filters";

export function Pagination({
  basePath,
  filters,
  totalCount,
}: {
  basePath: string;
  filters: CatalogFilters;
  totalCount: number;
}) {
  const totalPages = Math.max(Math.ceil(totalCount / filters.perPage), 1);
  if (totalPages <= 1) return null;

  function hrefFor(page: number) {
    const qs = filtersToSearchParams({ ...filters, page }).toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  const current = filters.page;
  const pages = new Set<number>([1, totalPages, current - 1, current, current + 1].filter((p) => p >= 1 && p <= totalPages));
  const sorted = Array.from(pages).sort((a, b) => a - b);

  return (
    <nav aria-label="Sayfalama" className="flex items-center justify-center gap-1 pt-4">
      <Link
        href={hrefFor(Math.max(current - 1, 1))}
        aria-disabled={current === 1}
        className={cn(
          "border-line flex size-9 items-center justify-center rounded-lg border",
          current === 1 && "pointer-events-none opacity-40"
        )}
      >
        <ChevronLeft className="size-4" />
      </Link>

      {sorted.map((page, i) => (
        <span key={page} className="flex items-center gap-1">
          {i > 0 && sorted[i - 1] !== page - 1 && <span className="text-muted-foreground px-1">…</span>}
          <Link
            href={hrefFor(page)}
            className={cn(
              "flex size-9 items-center justify-center rounded-lg text-sm font-medium",
              page === current ? "bg-primary text-primary-foreground" : "hover:bg-sand"
            )}
          >
            {page}
          </Link>
        </span>
      ))}

      <Link
        href={hrefFor(Math.min(current + 1, totalPages))}
        aria-disabled={current === totalPages}
        className={cn(
          "border-line flex size-9 items-center justify-center rounded-lg border",
          current === totalPages && "pointer-events-none opacity-40"
        )}
      >
        <ChevronRight className="size-4" />
      </Link>
    </nav>
  );
}
