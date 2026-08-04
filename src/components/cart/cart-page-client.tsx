"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { QtyStepper } from "@/components/product/qty-stepper";
import {
  selectItemCount,
  selectSubtotalExclVat,
  selectSubtotalInclVat,
  useCartStore,
} from "@/store/cart";
import { formatPrice, lineTotal, remainingForFreeShipping, withVat } from "@/lib/price";
import { UNIT_LABELS } from "@/lib/constants";
import { buildWhatsAppOrderMessage, buildWhatsAppUrl } from "@/lib/whatsapp";
import { createOrderRequest } from "@/app/actions/order-request";

export function CartPageClient({
  whatsappNumber,
  freeShippingThreshold,
  transferDiscountRate,
}: {
  whatsappNumber: string;
  freeShippingThreshold: number;
  transferDiscountRate: number;
}) {
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const setQty = useCartStore((s) => s.setQty);
  const removeItem = useCartStore((s) => s.removeItem);
  const clear = useCartStore((s) => s.clear);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ requestNo: string } | null>(null);

  if (!hasHydrated) return null;

  if (success) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-3 py-16 text-center">
        <div className="bg-primary-100 text-primary-700 flex size-14 items-center justify-center rounded-full">
          <ShoppingCart className="size-6" />
        </div>
        <h1 className="font-heading text-2xl font-bold">Talebiniz Alındı</h1>
        <p className="text-muted-foreground text-sm">
          Talep numaranız: <strong className="text-ink">{success.requestNo}</strong>. WhatsApp sohbeti yeni sekmede
          açıldı; açılmadıysa aşağıdaki bağlantıdan devam edebilirsiniz.
        </p>
        <div className="mt-2 flex gap-3">
          <Button render={<Link href={`/talep/${success.requestNo}`} />}>Talep Özetini Gör</Button>
          <Button variant="outline" render={<Link href="/kategori" />}>
            Alışverişe Devam Et
          </Button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center">
        <ShoppingCart className="text-muted-foreground size-10 opacity-40" />
        <p className="font-medium">Sepetiniz boş.</p>
        <Button render={<Link href="/kategori" />} className="mt-2">
          Ürünlere Göz At
        </Button>
      </div>
    );
  }

  const subtotalExclVat = selectSubtotalExclVat(items);
  const subtotalInclVat = selectSubtotalInclVat(items);
  const remaining = remainingForFreeShipping(subtotalExclVat, freeShippingThreshold);
  const itemCount = selectItemCount(items);

  async function handleSubmit(formData: FormData) {
    setSubmitting(true);
    setError(null);

    const result = await createOrderRequest({
      customerName: String(formData.get("customerName") ?? ""),
      companyName: String(formData.get("companyName") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      email: String(formData.get("email") ?? ""),
      note: String(formData.get("note") ?? ""),
      items: items.map((i) => ({
        productId: i.productId,
        sku: i.sku,
        title: i.title,
        qty: i.qty,
        unitPriceExclVat: i.unitPriceExclVat,
        vatRate: i.vatRate,
      })),
    });

    setSubmitting(false);

    if (!result.ok || !result.requestNo) {
      setError(result.error ?? "Talep gönderilemedi.");
      return;
    }

    const message = buildWhatsAppOrderMessage({
      requestNo: result.requestNo,
      items,
      siteUrl: window.location.origin,
    });
    window.open(buildWhatsAppUrl(whatsappNumber, message), "_blank", "noopener,noreferrer");

    setSuccess({ requestNo: result.requestNo });
    clear();
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="flex flex-col gap-3">
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">Sepetim ({itemCount})</h1>
        {items.map((item) => (
          <div key={item.productId} className="border-line bg-surface flex gap-4 rounded-2xl border p-3">
            <div className="bg-sand relative size-20 shrink-0 overflow-hidden rounded-xl">
              {item.thumbnail && <Image src={item.thumbnail} alt="" fill sizes="80px" className="object-cover" />}
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <Link href={`/urun/${item.slug}`} className="line-clamp-2 text-sm font-medium hover:underline">
                  {item.title}
                </Link>
                <p className="text-muted-foreground mt-1 text-xs">
                  {formatPrice(item.unitPriceExclVat)} / {UNIT_LABELS[item.unit] ?? item.unit} · KDV dahil{" "}
                  {formatPrice(withVat(item.unitPriceExclVat, item.vatRate))}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <QtyStepper
                  value={item.qty}
                  minOrderQty={item.minOrderQty}
                  orderStep={item.orderStep}
                  onChange={(qty) => setQty(item.productId, qty)}
                />
                <p className="w-24 text-right text-sm font-semibold">
                  {formatPrice(lineTotal(item.unitPriceExclVat, item.qty))}
                </p>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  aria-label="Sepetten çıkar"
                  className="text-muted-foreground hover:text-destructive p-1"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-5">
        <div className="border-line bg-surface rounded-2xl border p-5">
          <h2 className="mb-3 text-sm font-semibold">Sipariş Özeti</h2>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Ara toplam (KDV hariç)</span>
            <span className="font-medium">{formatPrice(subtotalExclVat)}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Genel toplam (KDV dahil)</span>
            <span className="font-bold">{formatPrice(subtotalInclVat)}</span>
          </div>
          {transferDiscountRate > 0 && (
            <p className="text-muted-foreground mt-2 text-xs">Havale/EFT ile ödemede %{transferDiscountRate} ek indirim.</p>
          )}
          <p className="text-muted-foreground mt-2 text-xs">
            {remaining > 0 ? (
              <>
                Kargonun bedava olmasına <strong className="text-ink">{formatPrice(remaining)}</strong> kaldı.
              </>
            ) : (
              "Kargo bedava sınırına ulaştınız."
            )}
          </p>
        </div>

        <form action={handleSubmit} className="border-line bg-surface flex flex-col gap-3 rounded-2xl border p-5">
          <h2 className="text-sm font-semibold">Sipariş Talebi Gönder</h2>
          <p className="text-muted-foreground text-xs">
            Ödeme alınmaz. Bilgileriniz kaydedilir ve WhatsApp&apos;a yönlendirilirsiniz.
          </p>
          <input
            name="customerName"
            required
            placeholder="Ad Soyad"
            className="border-line h-10 rounded-lg border px-3 text-sm outline-none"
          />
          <input
            name="companyName"
            placeholder="Firma adı (opsiyonel)"
            className="border-line h-10 rounded-lg border px-3 text-sm outline-none"
          />
          <input
            name="phone"
            required
            type="tel"
            placeholder="Telefon"
            className="border-line h-10 rounded-lg border px-3 text-sm outline-none"
          />
          <input
            name="email"
            type="email"
            placeholder="E-posta (opsiyonel)"
            className="border-line h-10 rounded-lg border px-3 text-sm outline-none"
          />
          <textarea
            name="note"
            rows={2}
            placeholder="Not (opsiyonel)"
            className="border-line resize-none rounded-lg border px-3 py-2 text-sm outline-none"
          />
          {error && <p className="text-destructive text-xs">{error}</p>}
          <Button type="submit" size="lg" disabled={submitting} className="mt-1">
            {submitting ? "Gönderiliyor…" : "Talebi Gönder ve WhatsApp'a Git"}
          </Button>
        </form>
      </div>
    </div>
  );
}
