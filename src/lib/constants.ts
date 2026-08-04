export const SITE_NAME = "Agora Toptan";

/** Yayına alırken .env'de NEXT_PUBLIC_SITE_URL olarak gerçek domain girilmeli. */
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com";

export const SITE_DESCRIPTION =
  "Ambalaj, temizlik ve hijyen ürünlerinde 3000'den fazla ürünle toptan tedarik.";

/** Sunucu tarafı fallback — gerçek değer site_settings tablosundan okunur. */
export const DEFAULT_WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "905000000000";
export const DEFAULT_PHONE_DISPLAY =
  process.env.NEXT_PUBLIC_PHONE_DISPLAY ?? "0850 000 00 00";

export const UNIT_LABELS: Record<string, string> = {
  adet: "Adet",
  koli: "Koli",
  paket: "Paket",
  kg: "Kg",
  rulo: "Rulo",
  top: "Top",
};

export const STOCK_STATUS_LABELS: Record<string, string> = {
  in_stock: "Stokta",
  low: "Son ürünler",
  out: "Tükendi",
  on_order: "Siparişe göre",
};

export const VAT_RATES = [1, 10, 20] as const;

export const SORT_OPTIONS = [
  { value: "onerilen", label: "Önerilen" },
  { value: "fiyat-artan", label: "Fiyat: Artan" },
  { value: "fiyat-azalan", label: "Fiyat: Azalan" },
  { value: "yeni", label: "Yeniler" },
  { value: "cok-satan", label: "Çok satanlar" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];

export const DEFAULT_SORT: SortValue = "onerilen";

export const PAGE_SIZE_OPTIONS = [24, 48, 96] as const;
export const DEFAULT_PAGE_SIZE = 24;

/** Ana sayfa/kategori sayfalarının container genişliği — mega menü ve 5'li grid için 1200'den geniş. */
export const CONTAINER_CLASS = "mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8";
