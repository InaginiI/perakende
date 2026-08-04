import { eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { db } from "@/db";
import { siteSettings, type SiteSettings } from "@/db/schema";
import { DEFAULT_PHONE_DISPLAY, DEFAULT_WHATSAPP_NUMBER } from "@/lib/constants";

const FALLBACK_SETTINGS: SiteSettings = {
  id: 1,
  whatsappNumber: DEFAULT_WHATSAPP_NUMBER,
  phoneDisplay: DEFAULT_PHONE_DISPLAY,
  freeShippingThreshold: 150000,
  transferDiscountRate: 3,
  announcementText: "1.500 TL üzeri kargo ücretsiz · Havale/EFT'de %3 indirim",
  updatedAt: new Date(),
};

/** Duyuru çubuğu, WhatsApp numarası, kargo limiti — tek satırlık ayar tablosu. */
export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    const [row] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1)).limit(1);
    return row ?? FALLBACK_SETTINGS;
  },
  ["site-settings"],
  { tags: ["settings"], revalidate: 3600 }
);
