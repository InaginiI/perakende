import { and, asc, desc, eq, gt, gte, inArray, lte, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { brands, categories, productAttributes, products, stockStatusEnum } from "@/db/schema";

type StockStatus = (typeof stockStatusEnum.enumValues)[number];
import type { ProductCardData } from "@/types/product";
import type { CatalogFilters } from "@/lib/filters";
import type { SortValue } from "@/lib/constants";

/** Ürün kartı için budanmış kolon seçimi — tüm home/katalog sorguları bunu paylaşır. */
const CARD_COLUMNS = {
  id: products.id,
  sku: products.sku,
  slug: products.slug,
  title: products.title,
  thumbnail: products.thumbnail,
  price: products.price,
  listPrice: products.listPrice,
  vatRate: products.vatRate,
  unit: products.unit,
  unitsPerCase: products.unitsPerCase,
  minOrderQty: products.minOrderQty,
  orderStep: products.orderStep,
  stock: products.stock,
  stockStatus: products.stockStatus,
  isFeatured: products.isFeatured,
  isNew: products.isNew,
  isBestseller: products.isBestseller,
} as const;

export async function getFeaturedProducts(limit = 8): Promise<ProductCardData[]> {
  return db
    .select(CARD_COLUMNS)
    .from(products)
    .where(and(eq(products.isActive, true), eq(products.isFeatured, true)))
    .orderBy(desc(products.createdAt))
    .limit(limit);
}

export async function getBestsellerProducts(limit = 10): Promise<ProductCardData[]> {
  return db
    .select(CARD_COLUMNS)
    .from(products)
    .where(and(eq(products.isActive, true), eq(products.isBestseller, true)))
    .orderBy(desc(products.createdAt))
    .limit(limit);
}

/** "Haftanın Fırsatları" rayı — liste fiyatı > satış fiyatı olan ürünler. */
export async function getDiscountedProducts(limit = 10): Promise<ProductCardData[]> {
  return db
    .select(CARD_COLUMNS)
    .from(products)
    .where(and(eq(products.isActive, true), sql`${products.listPrice} > ${products.price}`))
    .orderBy(asc(products.price))
    .limit(limit);
}

export async function getNewProducts(limit = 10): Promise<ProductCardData[]> {
  return db
    .select(CARD_COLUMNS)
    .from(products)
    .where(and(eq(products.isActive, true), eq(products.isNew, true)))
    .orderBy(desc(products.createdAt))
    .limit(limit);
}

export async function getInStockProductCount(): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)` })
    .from(products)
    .where(and(eq(products.isActive, true), gt(products.stock, 0)));
  return Number(row?.count ?? 0);
}

// ---------------------------------------------------------------------------
// Katalog sorgusu — /kategori/[[...slug]] ve /arama ortak kullanır.
// ---------------------------------------------------------------------------

export interface CatalogQueryOptions {
  categoryIds?: number[]; // undefined = kategori kısıtı yok (tüm katalog)
  searchQuery?: string; // /arama için — tr_normalize edilmiş trigram eşleşmesi
  filters: CatalogFilters;
}

/**
 * Ortak WHERE koşulları. `excludeBrand`/`excludeStock` facet sayaçlarında o
 * boyutun kendi filtresini dışarıda bırakmak için kullanılır (standart
 * faceted search davranışı: "bu markayı seçersem kaç sonuç çıkar" sorusu,
 * zaten seçili markaya göre daraltılmamış olmalı).
 */
function buildConditions(
  options: CatalogQueryOptions,
  opts: { excludeBrand?: boolean; excludeStock?: boolean } = {}
): SQL[] {
  const { categoryIds, searchQuery, filters } = options;
  const conditions: SQL[] = [eq(products.isActive, true)];

  if (categoryIds) {
    conditions.push(inArray(products.categoryId, categoryIds));
  }
  if (searchQuery) {
    const normalized = searchQuery.trim();
    if (normalized) {
      // word_similarity (`<%`) kullanılır — tam string benzerliği (`%`) kısa
      // sorgu / uzun search_vector için neredeyse hiç eşleşmez. Bkz. db/queries/search.ts.
      conditions.push(sql`tr_normalize(${normalized}) <% ${products.searchVector}`);
    }
  }
  if (!opts.excludeBrand && filters.brands.length > 0) {
    conditions.push(inArray(brands.slug, filters.brands));
  }
  if (!opts.excludeStock && filters.stock.length > 0) {
    conditions.push(inArray(products.stockStatus, filters.stock as StockStatus[]));
  }
  if (filters.priceMin !== undefined) conditions.push(gte(products.price, filters.priceMin));
  if (filters.priceMax !== undefined) conditions.push(lte(products.price, filters.priceMax));

  return conditions;
}

function sortToOrderBy(sort: SortValue) {
  switch (sort) {
    case "fiyat-artan":
      return [asc(products.price)];
    case "fiyat-azalan":
      return [desc(products.price)];
    case "yeni":
      return [desc(products.createdAt)];
    case "cok-satan":
      return [desc(products.isBestseller), desc(products.createdAt)];
    default:
      return [desc(products.isFeatured), desc(products.isBestseller), desc(products.createdAt)];
  }
}

export async function getCatalogProducts(
  options: CatalogQueryOptions
): Promise<{ items: ProductCardData[]; totalCount: number }> {
  const conditions = buildConditions(options);
  const offset = (options.filters.page - 1) * options.filters.perPage;

  // Arama sorgusu varken "Önerilen" sıralama alaka düzeyine (word_similarity) göre olmalı,
  // öne çıkan/çok satan öncelik sırasına göre değil.
  const orderBy =
    options.searchQuery && options.filters.sort === "onerilen"
      ? [desc(sql`word_similarity(tr_normalize(${options.searchQuery}), ${products.searchVector})`)]
      : sortToOrderBy(options.filters.sort);

  const [items, [{ count }]] = await Promise.all([
    db
      .select(CARD_COLUMNS)
      .from(products)
      .leftJoin(brands, eq(products.brandId, brands.id))
      .where(and(...conditions))
      .orderBy(...orderBy)
      .limit(options.filters.perPage)
      .offset(offset),
    db
      .select({ count: sql<number>`count(*)` })
      .from(products)
      .leftJoin(brands, eq(products.brandId, brands.id))
      .where(and(...conditions)),
  ]);

  return { items, totalCount: Number(count) };
}

export interface FacetCount {
  value: string;
  label: string;
  count: number;
}

/** Marka facet'i — filtre paneli için, "bu markayı seçersem kaç sonuç" sayısı. */
export async function getBrandFacets(options: CatalogQueryOptions): Promise<FacetCount[]> {
  const conditions = buildConditions(options, { excludeBrand: true });
  const rows = await db
    .select({ slug: brands.slug, name: brands.name, count: sql<number>`count(*)` })
    .from(products)
    .innerJoin(brands, eq(products.brandId, brands.id))
    .where(and(...conditions))
    .groupBy(brands.slug, brands.name)
    .orderBy(desc(sql`count(*)`));

  return rows.map((r) => ({ value: r.slug, label: r.name, count: Number(r.count) }));
}

const STOCK_STATUS_ORDER = ["in_stock", "low", "on_order", "out"] as const;

/** Stok durumu facet'i. */
export async function getStockFacets(options: CatalogQueryOptions): Promise<FacetCount[]> {
  const conditions = buildConditions(options, { excludeStock: true });
  const rows = await db
    .select({ status: products.stockStatus, count: sql<number>`count(*)` })
    .from(products)
    .leftJoin(brands, eq(products.brandId, brands.id))
    .where(and(...conditions))
    .groupBy(products.stockStatus);

  const byStatus = new Map(rows.map((r) => [r.status, Number(r.count)]));
  return STOCK_STATUS_ORDER.filter((s) => byStatus.has(s)).map((s) => ({
    value: s,
    label: s,
    count: byStatus.get(s) ?? 0,
  }));
}

/** sitemap.ts için — tüm aktif ürünlerin slug + güncellenme tarihi. */
export async function getAllProductSlugsForSitemap() {
  return db
    .select({ slug: products.slug, updatedAt: products.updatedAt })
    .from(products)
    .where(eq(products.isActive, true));
}

export async function getProductBySlug(slug: string) {
  const [row] = await db.select().from(products).where(eq(products.slug, slug)).limit(1);
  return row;
}

/** Ürün detay sayfası — ürün + kategori + marka tek sorguda. */
export async function getProductDetail(slug: string) {
  const [row] = await db
    .select({
      product: products,
      category: {
        id: categories.id,
        name: categories.name,
        slug: categories.slug,
        parentId: categories.parentId,
        path: categories.path,
      },
      brand: { name: brands.name, slug: brands.slug },
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .leftJoin(brands, eq(products.brandId, brands.id))
    .where(eq(products.slug, slug))
    .limit(1);
  return row;
}

export async function getProductAttributesByProductId(productId: number) {
  return db
    .select({ key: productAttributes.key, value: productAttributes.value })
    .from(productAttributes)
    .where(eq(productAttributes.productId, productId));
}

export async function getRelatedProducts(categoryId: number, excludeProductId: number, limit = 4): Promise<ProductCardData[]> {
  return db
    .select(CARD_COLUMNS)
    .from(products)
    .where(and(eq(products.isActive, true), eq(products.categoryId, categoryId), sql`${products.id} != ${excludeProductId}`))
    .orderBy(desc(products.isBestseller), desc(products.createdAt))
    .limit(limit);
}
