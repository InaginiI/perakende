import { and, asc, eq, isNull } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { db } from "@/db";
import { categories, type Category } from "@/db/schema";

export interface CategoryNode extends Category {
  children: Category[];
}

/**
 * Mega menü ve footer için tüm kategori ağacı. Her istekte DB'ye gitmesin
 * diye `unstable_cache` ile sarılı; ürün/kategori değiştiğinde
 * `revalidateTag("categories")` ile temizlenir (bkz. actions/*).
 */
export const getCategoryTree = unstable_cache(
  async (): Promise<CategoryNode[]> => {
    const all = await db
      .select()
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(asc(categories.sortOrder));

    const topLevel = all.filter((c) => c.parentId === null);
    const byParent = new Map<number, Category[]>();
    for (const c of all) {
      if (c.parentId === null) continue;
      const list = byParent.get(c.parentId) ?? [];
      list.push(c);
      byParent.set(c.parentId, list);
    }

    return topLevel.map((top) => ({ ...top, children: byParent.get(top.id) ?? [] }));
  },
  ["category-tree"],
  { tags: ["categories"], revalidate: 3600 }
);

export async function getCategoryBySlug(slug: string): Promise<Category | undefined> {
  const [row] = await db.select().from(categories).where(eq(categories.slug, slug)).limit(1);
  return row;
}

/** path ("/1/14/") içindeki id'lerden breadcrumb için ata zincirini üretir. */
export async function getCategoryAncestors(category: Pick<Category, "id" | "path">): Promise<Category[]> {
  const ids = category.path.split("/").filter(Boolean).map(Number).filter((n) => n !== category.id);
  if (ids.length === 0) return [];
  const all = await db.select().from(categories);
  const byId = new Map(all.map((c) => [c.id, c]));
  return ids.map((id) => byId.get(id)).filter((c): c is Category => Boolean(c));
}

export async function getSubcategories(parentId: number): Promise<Category[]> {
  return db
    .select()
    .from(categories)
    .where(and(eq(categories.parentId, parentId), eq(categories.isActive, true)))
    .orderBy(asc(categories.sortOrder));
}

export async function getTopLevelCategories(): Promise<Category[]> {
  return db
    .select()
    .from(categories)
    .where(and(isNull(categories.parentId), eq(categories.isActive, true)))
    .orderBy(asc(categories.sortOrder));
}
