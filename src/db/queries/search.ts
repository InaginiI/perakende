import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";

export interface CategorySuggestion {
  id: number;
  name: string;
  slug: string;
}

export interface ProductSuggestion {
  id: number;
  title: string;
  slug: string;
  sku: string;
  thumbnail: string | null;
  price: number;
}

/** Header'daki öneri paneli için — kategori adı Türkçe normalize edilmiş eşleşme. */
export async function searchCategorySuggestions(query: string, limit = 4): Promise<CategorySuggestion[]> {
  return db
    .select({ id: categories.id, name: categories.name, slug: categories.slug })
    .from(categories)
    .where(and(eq(categories.isActive, true), sql`tr_normalize(${categories.name}) ILIKE tr_normalize(${"%" + query + "%"})`))
    .limit(limit);
}

/**
 * Ürün önerileri — pg_trgm `word_similarity` (`<%`) ile sıralı. Tam string
 * benzerliği (`%`/`similarity()`) burada YANLIŞ araç: arama kutusuna kısa
 * bir kelime yazılırken, search_vector (başlık+sku+açıklama) çok daha uzun
 * olduğundan tüm-string benzerliği neredeyse her zaman varsayılan 0.3
 * eşiğinin altında kalır ("poset" -> "Çöp Poşeti..." eşleşmesi kaçar).
 * `word_similarity`, sorgunun hedef metindeki EN İYİ kelime penceresiyle
 * ne kadar örtüştüğünü ölçer — arama kutusu için doğru semantik budur.
 */
export async function searchProductSuggestions(query: string, limit = 6): Promise<ProductSuggestion[]> {
  return db
    .select({
      id: products.id,
      title: products.title,
      slug: products.slug,
      sku: products.sku,
      thumbnail: products.thumbnail,
      price: products.price,
    })
    .from(products)
    .where(and(eq(products.isActive, true), sql`tr_normalize(${query}) <% ${products.searchVector}`))
    .orderBy(desc(sql`word_similarity(tr_normalize(${query}), ${products.searchVector})`))
    .limit(limit);
}

export async function countSearchResults(query: string): Promise<number> {
  const [row] = await db
    .select({ count: sql<number>`count(*)` })
    .from(products)
    .where(and(eq(products.isActive, true), sql`tr_normalize(${query}) <% ${products.searchVector}`));
  return Number(row?.count ?? 0);
}
