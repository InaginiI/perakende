import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { brands, products } from "@/db/schema";

export async function getBrandsWithProductCounts() {
  const rows = await db
    .select({ id: brands.id, name: brands.name, slug: brands.slug, count: sql<number>`count(${products.id})` })
    .from(brands)
    .leftJoin(products, and(eq(products.brandId, brands.id), eq(products.isActive, true)))
    .where(eq(brands.isActive, true))
    .groupBy(brands.id, brands.name, brands.slug)
    .orderBy(brands.name);

  return rows.map((r) => ({ ...r, count: Number(r.count) }));
}
