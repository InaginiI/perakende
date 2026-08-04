import type { Metadata } from "next";
import { getSiteSettings } from "@/db/queries/settings";
import { CONTAINER_CLASS } from "@/lib/constants";
import { CartPageClient } from "@/components/cart/cart-page-client";

export const metadata: Metadata = { title: "Sepetim" };

export default async function CartPage() {
  const settings = await getSiteSettings();

  return (
    <div className={`${CONTAINER_CLASS} py-8`}>
      <CartPageClient
        whatsappNumber={settings.whatsappNumber}
        freeShippingThreshold={settings.freeShippingThreshold}
        transferDiscountRate={settings.transferDiscountRate}
      />
    </div>
  );
}
