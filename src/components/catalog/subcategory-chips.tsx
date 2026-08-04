import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Category } from "@/db/schema";

export function SubcategoryChips({
  topSlug,
  subcategories,
  activeSlug,
}: {
  topSlug: string;
  subcategories: Category[];
  activeSlug?: string;
}) {
  if (subcategories.length === 0) return null;

  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      <Link
        href={`/kategori/${topSlug}`}
        className={cn(
          "border-line shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium whitespace-nowrap",
          !activeSlug ? "bg-primary text-primary-foreground border-primary" : "hover:bg-sand"
        )}
      >
        Tümü
      </Link>
      {subcategories.map((sub) => (
        <Link
          key={sub.slug}
          href={`/kategori/${topSlug}/${sub.slug}`}
          className={cn(
            "border-line shrink-0 rounded-full border px-3.5 py-1.5 text-sm font-medium whitespace-nowrap",
            activeSlug === sub.slug ? "bg-primary text-primary-foreground border-primary" : "hover:bg-sand"
          )}
        >
          {sub.name}
          <span className="ml-1 opacity-70">({sub.productCount})</span>
        </Link>
      ))}
    </div>
  );
}
