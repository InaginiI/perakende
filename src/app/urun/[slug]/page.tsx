import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { getProductAttributesByProductId, getProductDetail, getRelatedProducts } from "@/db/queries/products";
import { getCategoryAncestors } from "@/db/queries/categories";
import { getSiteSettings } from "@/db/queries/settings";
import { CONTAINER_CLASS, UNIT_LABELS } from "@/lib/constants";
import { buildWhatsAppInquiryMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { Breadcrumb, type Crumb } from "@/components/catalog/breadcrumb";
import { Gallery } from "@/components/product/gallery";
import { PriceDisplay } from "@/components/product/price-display";
import { StockBadge } from "@/components/product/stock-badge";
import { SpecTable } from "@/components/product/spec-table";
import { AddToCartDetail } from "@/components/product/add-to-cart-detail";
import { ProductRail } from "@/components/home/product-rail";
import { Button } from "@/components/ui/button";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getProductDetail(slug);
  if (!detail) return {};
  return {
    title: detail.product.metaTitle ?? detail.product.title,
    description: detail.product.metaDescription ?? detail.product.shortDescription ?? undefined,
  };
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const detail = await getProductDetail(slug);
  if (!detail) notFound();

  const { product, category, brand } = detail;

  const [ancestors, attributes, related, settings] = await Promise.all([
    getCategoryAncestors(category),
    getProductAttributesByProductId(product.id),
    getRelatedProducts(category.id, product.id, 4),
    getSiteSettings(),
  ]);

  const topAncestor = ancestors[0];
  const breadcrumbItems: Crumb[] = [
    ...(topAncestor ? [{ label: topAncestor.name, href: `/kategori/${topAncestor.slug}` }] : []),
    {
      label: category.name,
      href: topAncestor ? `/kategori/${topAncestor.slug}/${category.slug}` : `/kategori/${category.slug}`,
    },
    { label: product.title },
  ];

  const spec: Record<string, string> = {
    ...(product.specJson as Record<string, string> | null),
    ...(brand ? { Marka: brand.name } : {}),
    ...Object.fromEntries(attributes.map((a) => [a.key, a.value])),
  };

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    buildWhatsAppInquiryMessage({ title: product.title, sku: product.sku, url: `/urun/${product.slug}` })
  );

  const cardData = {
    id: product.id,
    sku: product.sku,
    slug: product.slug,
    title: product.title,
    thumbnail: product.thumbnail,
    price: product.price,
    listPrice: product.listPrice,
    vatRate: product.vatRate,
    unit: product.unit,
    unitsPerCase: product.unitsPerCase,
    minOrderQty: product.minOrderQty,
    orderStep: product.orderStep,
    stock: product.stock,
    stockStatus: product.stockStatus,
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    isBestseller: product.isBestseller,
  };

  return (
    <div className={`${CONTAINER_CLASS} flex flex-col gap-10 py-8`}>
      <Breadcrumb items={breadcrumbItems} />

      <div className="grid gap-10 lg:grid-cols-2">
        <Gallery images={product.images.length > 0 ? product.images : []} title={product.title} />

        <div className="flex flex-col gap-4">
          <div>
            <p className="text-muted-foreground text-xs">
              SKU: {product.sku} {brand && `· ${brand.name}`}
            </p>
            <h1 className="font-heading mt-1 text-2xl font-bold text-balance sm:text-3xl">{product.title}</h1>
          </div>

          <PriceDisplay
            price={product.price}
            listPrice={product.listPrice}
            vatRate={product.vatRate}
            unit={product.unit}
            unitsPerCase={product.unitsPerCase}
            size="lg"
          />

          <StockBadge status={product.stockStatus} />

          {product.shortDescription && <p className="text-muted-foreground text-sm leading-relaxed">{product.shortDescription}</p>}

          <div className="border-line bg-sand rounded-2xl border p-4 text-sm">
            <p>
              Koli içi: <strong>{product.unitsPerCase.toLocaleString("tr-TR")} adet</strong>
            </p>
            <p className="mt-1">
              Minimum sipariş: <strong>{product.minOrderQty.toLocaleString("tr-TR")} {UNIT_LABELS[product.unit] ?? product.unit}</strong>
              {product.orderStep > 1 && <> · {product.orderStep} katlarıyla</>}
            </p>
          </div>

          <AddToCartDetail product={cardData} />

          <Button variant="outline" size="lg" className="w-fit" render={<a href={whatsappUrl} target="_blank" rel="noopener noreferrer" />}>
            <MessageCircle /> WhatsApp&apos;tan Sor
          </Button>

          <SpecTable spec={spec} />
        </div>
      </div>

      {related.length > 0 && <ProductRail title="Benzer Ürünler" products={related} />}
    </div>
  );
}
