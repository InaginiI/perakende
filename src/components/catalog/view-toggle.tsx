import Link from "next/link";
import { LayoutGrid, List } from "lucide-react";
import { cn } from "@/lib/utils";
import { filtersToSearchParams, type CatalogFilters } from "@/lib/filters";

export function ViewToggle({ basePath, filters }: { basePath: string; filters: CatalogFilters }) {
  function hrefFor(view: "grid" | "list") {
    const qs = filtersToSearchParams({ ...filters, view }).toString();
    return qs ? `${basePath}?${qs}` : basePath;
  }

  return (
    <div className="border-line flex items-center rounded-lg border">
      <Link
        href={hrefFor("grid")}
        aria-label="Izgara görünümü"
        className={cn("flex size-9 items-center justify-center rounded-l-lg", filters.view === "grid" && "bg-sand")}
      >
        <LayoutGrid className="size-4" />
      </Link>
      <Link
        href={hrefFor("list")}
        aria-label="Liste görünümü"
        className={cn("flex size-9 items-center justify-center rounded-r-lg", filters.view === "list" && "bg-sand")}
      >
        <List className="size-4" />
      </Link>
    </div>
  );
}
