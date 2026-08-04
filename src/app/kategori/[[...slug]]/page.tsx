import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCategoryBySlug, getSubcategories } from "@/db/queries/categories";
import { getBrandFacets, getCatalogProducts, getStockFacets } from "@/db/queries/products";
import { filtersToSearchParams, parseCatalogFilters, type RawSearchParams } from "@/lib/filters";
import { CONTAINER_CLASS } from "@/lib/constants";
import { Breadcrumb, type Crumb } from "@/components/catalog/breadcrumb";
import { SubcategoryChips } from "@/components/catalog/subcategory-chips";
import { FilterSidebar } from "@/components/catalog/filter-sidebar";
import { ActiveFilters } from "@/components/catalog/active-filters";
import { SortSelect } from "@/components/catalog/sort-select";
import { ViewToggle } from "@/components/catalog/view-toggle";
import { Pagination } from "@/components/catalog/pagination";
import { EmptyState } from "@/components/catalog/empty-state";
import { ProductCard } from "@/components/product/product-card";
import { ProductListRow } from "@/components/product/product-list-row";
import type { Category } from "@/db/schema";

interface PageProps {
  params: Promise<{ slug?: string[] }>;
  searchParams: Promise<RawSearchParams>;
}

async function resolveCategoryContext(slug: string[]) {
  if (slug.length === 0) {
    return {
      categoryIds: undefined as number[] | undefined,
      basePath: "/kategori",
      heading: "Tüm Ürünler",
      breadcrumbItems: [] as Crumb[],
      subcategoryChips: null as { topSlug: string; subcategories: Category[]; activeSlug?: string } | null,
    };
  }

  if (slug.length === 1) {
    const topCategory = await getCategoryBySlug(slug[0]);
    if (!topCategory) notFound();
    const subcats = await getSubcategories(topCategory.id);
    // Ürünler yalnızca alt kategorilere atanır (bkz. seed) — ana kategori
    // sayfası alt ağacın tamamını gösterir.
    const categoryIds = subcats.length > 0 ? subcats.map((s) => s.id) : [topCategory.id];
    return {
      categoryIds,
      basePath: `/kategori/${topCategory.slug}`,
      heading: topCategory.name,
      breadcrumbItems: [{ label: topCategory.name }] as Crumb[],
      subcategoryChips: { topSlug: topCategory.slug, subcategories: subcats },
    };
  }

  if (slug.length === 2) {
    const [topCategory, subCategory] = await Promise.all([getCategoryBySlug(slug[0]), getCategoryBySlug(slug[1])]);
    if (!topCategory || !subCategory || subCategory.parentId !== topCategory.id) notFound();
    const subcats = await getSubcategories(topCategory.id);
    return {
      categoryIds: [subCategory.id],
      basePath: `/kategori/${topCategory.slug}/${subCategory.slug}`,
      heading: subCategory.name,
      breadcrumbItems: [
        { label: topCategory.name, href: `/kategori/${topCategory.slug}` },
        { label: subCategory.name },
      ] as Crumb[],
      subcategoryChips: { topSlug: topCategory.slug, subcategories: subcats, activeSlug: subCategory.slug },
    };
  }

  notFound();
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug = [] } = await params;
  if (slug.length === 0) return { title: "Tüm Ürünler" };
  const { heading } = await resolveCategoryContext(slug);
  return { title: heading };
}

export default async function CategoryPage({ params, searchParams }: PageProps) {
  const { slug = [] } = await params;
  const rawSearchParams = await searchParams;
  const filters = parseCatalogFilters(rawSearchParams);

  const { categoryIds, basePath, heading, breadcrumbItems, subcategoryChips } = await resolveCategoryContext(slug);

  const queryOptions = { categoryIds, filters };
  const [{ items, totalCount }, brandFacets, stockFacets] = await Promise.all([
    getCatalogProducts(queryOptions),
    getBrandFacets(queryOptions),
    getStockFacets(queryOptions),
  ]);

  const brandLabels = Object.fromEntries(brandFacets.map((f) => [f.value, f.label]));
  const currentQueryString = filtersToSearchParams(filters).toString();

  return (
    <div className={`${CONTAINER_CLASS} flex flex-col gap-5 py-8`}>
      <Breadcrumb items={breadcrumbItems} />
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">{heading}</h1>

      {subcategoryChips && (
        <SubcategoryChips
          topSlug={subcategoryChips.topSlug}
          subcategories={subcategoryChips.subcategories}
          activeSlug={subcategoryChips.activeSlug}
        />
      )}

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
            <EmptyState clearFiltersHref={basePath} />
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
