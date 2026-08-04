import type { CartItem } from "@/types/cart";
import { formatPrice, lineTotal, withVat } from "./price";
import { UNIT_LABELS } from "./constants";

/**
 * wa.me linkine 30 kalemlik bir sepet sığmaz (URL uzunluk limiti ~2000 karakter,
 * WhatsApp pratikte çok daha erken kırpar). Bu yüzden sepet önce sunucuda
 * `order_requests`'e yazılır (bkz. src/app/actions/order-request.ts), burada
 * yalnızca KISA bir özet + talep numarası + siteye link WhatsApp'a gönderilir.
 * Satıcının elinde her zaman DB'de tam kayıt kalır; mesaj kaybolsa da talep kaybolmaz.
 */
export function buildWhatsAppOrderMessage(params: {
  requestNo: string;
  items: CartItem[];
  siteUrl: string;
}): string {
  const { requestNo, items, siteUrl } = params;

  const totalExclVat = items.reduce(
    (sum, item) => sum + lineTotal(item.unitPriceExclVat, item.qty),
    0
  );
  const totalInclVat = items.reduce(
    (sum, item) => sum + lineTotal(withVat(item.unitPriceExclVat, item.vatRate), item.qty),
    0
  );

  const itemCount = items.length;
  const preview = items
    .slice(0, 5)
    .map((item) => `• ${item.title} — ${item.qty} ${UNIT_LABELS[item.unit] ?? item.unit}`)
    .join("\n");
  const moreLine = itemCount > 5 ? `\n… ve ${itemCount - 5} ürün daha` : "";

  return [
    `Merhaba, *${requestNo}* numaralı sipariş talebimi iletmek istiyorum.`,
    "",
    preview + moreLine,
    "",
    `Ara toplam (KDV hariç): ${formatPrice(totalExclVat)}`,
    `Genel toplam (KDV dahil): ${formatPrice(totalInclVat)}`,
    "",
    `Talebin tam detayı: ${siteUrl}/talep/${requestNo}`,
  ].join("\n");
}

/** Ürün detayında "WhatsApp'tan Sor" butonu için tekil ürün sorgu mesajı. */
export function buildWhatsAppInquiryMessage(params: { title: string; sku: string; url: string }): string {
  const { title, sku, url } = params;
  return [
    `Merhaba, bir ürün hakkında bilgi almak istiyorum:`,
    `${title} (SKU: ${sku})`,
    url,
  ].join("\n");
}

/** WhatsApp numarasını ("905xxxxxxxxx") ve mesajı `wa.me` linkine dönüştürür. */
export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const digitsOnly = phoneNumber.replace(/\D/g, "");
  return `https://wa.me/${digitsOnly}?text=${encodeURIComponent(message)}`;
}
