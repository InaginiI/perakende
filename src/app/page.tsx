import { getCategoryTree } from "@/db/queries/categories";
import { getSiteSettings } from "@/db/queries/settings";
import { getBestsellerProducts, getDiscountedProducts } from "@/db/queries/products";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { CONTAINER_CLASS } from "@/lib/constants";
import { Hero } from "@/components/home/hero";
import { TrustStrip } from "@/components/home/trust-strip";
import { CategoryCircles } from "@/components/home/category-circles";
import { ProductRail } from "@/components/home/product-rail";
import { PromoBanner } from "@/components/home/promo-banner";
import { DealCountdown } from "@/components/home/deal-countdown";

export const revalidate = 600;

export default async function HomePage() {
  const [categoryTree, settings, discounted, bestsellers] = await Promise.all([
    getCategoryTree(),
    getSiteSettings(),
    getDiscountedProducts(10),
    getBestsellerProducts(10),
  ]);

  // CategoryNode, Category'nin üstünde bir `children` alanı taşır; yapısal
  // olarak Category'ye uyduğu için doğrudan kullanılabilir.
  const topCategories = categoryTree;
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsappNumber,
    "Merhaba, ürünleriniz hakkında bilgi almak istiyorum."
  );
  const promoCategories = topCategories.length >= 6 ? [topCategories[0], topCategories[5]] : null;

  return (
    <div className={`${CONTAINER_CLASS} flex flex-col gap-14 py-8 sm:gap-20 sm:py-12`}>
      {/* 1. Hero */}
      <Hero whatsappUrl={whatsappUrl} />

      {/* 2. Güven şeridi */}
      <TrustStrip />

      {/* 3. Dairesel kategoriler */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-heading text-xl font-bold sm:text-2xl">Kategoriler</h2>
        </div>
        <CategoryCircles categories={topCategories} />
      </section>

      {/* 4. Haftanın Fırsatları */}
      <ProductRail title="Haftanın Fırsatları" products={discounted} viewAllHref="/kategori" />

      {/* 5. Promo bandı */}
      {promoCategories && <PromoBanner categories={promoCategories as [typeof topCategories[number], typeof topCategories[number]]} />}

      {/* 6. En Çok Satan */}
      <ProductRail title="En Çok Satan Ürünler" products={bestsellers} viewAllHref="/kategori" />

      {/* 7. Geri sayımlı fırsat bloğu */}
      <DealCountdown />
    </div>
  );
}
