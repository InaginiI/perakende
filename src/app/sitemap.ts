import type { MetadataRoute } from "next";
import { getCategoryTree } from "@/db/queries/categories";
import { getAllProductSlugsForSitemap } from "@/db/queries/products";
import { SITE_URL } from "@/lib/constants";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categoryTree, productSlugs] = await Promise.all([getCategoryTree(), getAllProductSlugsForSitemap()]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/kategori`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/markalar`, changeFrequency: "weekly", priority: 0.5 },
    { url: `${SITE_URL}/iletisim`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/hakkimizda`, changeFrequency: "monthly", priority: 0.3 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categoryTree.flatMap((top) => [
    { url: `${SITE_URL}/kategori/${top.slug}`, changeFrequency: "daily" as const, priority: 0.8 },
    ...top.children.map((sub) => ({
      url: `${SITE_URL}/kategori/${top.slug}/${sub.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.7,
    })),
  ]);

  const productRoutes: MetadataRoute.Sitemap = productSlugs.map((p) => ({
    url: `${SITE_URL}/urun/${p.slug}`,
    lastModified: p.updatedAt,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
