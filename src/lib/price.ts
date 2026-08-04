/**
 * Tüm parasal değerler veritabanında KURUŞ cinsinden integer olarak saklanır
 * (float yuvarlama hatasına karşı). Bu dosya tek fiyat kaynağıdır — hiçbir
 * bileşen kendi formatlama/KDV hesabını yapmamalı, buradaki fonksiyonları
 * kullanmalıdır.
 */

const TRY_FORMATTER = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Kuruş -> "₺1.250,00" */
export function formatPrice(kurus: number): string {
  return TRY_FORMATTER.format(kurus / 100);
}

/** Kuruş -> "1.250,00" (para birimi simgesiz, tablo/liste görünümleri için) */
export function formatPriceBare(kurus: number): string {
  return (kurus / 100).toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** KDV hariç fiyata KDV ekler. `vatRate` yüzde olarak (ör. 20). Kuruş döner. */
export function withVat(priceExclVatKurus: number, vatRatePercent: number): number {
  return Math.round(priceExclVatKurus * (1 + vatRatePercent / 100));
}

/** Koli/paket fiyatından birim (tekil adet) fiyatı çıkarır. Kuruş döner. */
export function unitPrice(casePriceKurus: number, unitsPerCase: number): number {
  if (unitsPerCase <= 1) return casePriceKurus;
  return Math.round(casePriceKurus / unitsPerCase);
}

/** İndirim yüzdesi (liste fiyatı > satış fiyatı ise). Yoksa null. */
export function discountPercent(price: number, listPrice: number | null | undefined): number | null {
  if (!listPrice || listPrice <= price) return null;
  return Math.round(((listPrice - price) / listPrice) * 100);
}

/**
 * Bir ürünün toplam satır tutarını hesaplar (sepet/talep özetinde kullanılır).
 * qty: sipariş adedi (order_step katları varsayılır, burada doğrulanmaz).
 */
export function lineTotal(unitPriceKurus: number, qty: number): number {
  return unitPriceKurus * qty;
}

/**
 * Seçilen adedi `minOrderQty` ve `orderStep` kısıtlarına göre en yakın
 * geçerli değere yuvarlar. Adet seçici (qty-stepper) ve sepet doğrulaması
 * ortak bu fonksiyonu kullanır.
 */
export function clampToOrderStep(
  qty: number,
  { minOrderQty, orderStep }: { minOrderQty: number; orderStep: number }
): number {
  const min = Math.max(minOrderQty, orderStep, 1);
  if (qty <= min) return min;
  const stepsAboveMin = Math.round((qty - min) / orderStep);
  return min + stepsAboveMin * orderStep;
}

/** Kargo bedava eşiğine kalan tutar. Eşiğe ulaşıldıysa 0. Kuruş döner. */
export function remainingForFreeShipping(subtotalKurus: number, thresholdKurus: number): number {
  return Math.max(thresholdKurus - subtotalKurus, 0);
}
