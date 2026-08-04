"use server";

import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { orderRequestItems, orderRequests } from "@/db/schema";
import { lineTotal, withVat } from "@/lib/price";

const cartItemSchema = z.object({
  productId: z.number(),
  sku: z.string(),
  title: z.string(),
  qty: z.number().int().positive(),
  unitPriceExclVat: z.number().int().nonnegative(),
  vatRate: z.number().int(),
});

const createOrderRequestSchema = z.object({
  customerName: z.string().trim().min(2, "Ad soyad gerekli"),
  companyName: z.string().trim().optional(),
  phone: z.string().trim().min(10, "Telefon numarası gerekli"),
  email: z.string().trim().email().optional().or(z.literal("")),
  note: z.string().trim().optional(),
  items: z.array(cartItemSchema).min(1, "Sepetiniz boş"),
});

export type CreateOrderRequestInput = z.infer<typeof createOrderRequestSchema>;

export interface CreateOrderRequestResult {
  ok: boolean;
  requestNo?: string;
  error?: string;
}

/**
 * Sepeti "talep" olarak kaydeder. Ödeme entegrasyonu yok — sipariş
 * WhatsApp/telefon üzerinden kapanır (bkz. plan). Talep numarası DB'de
 * kalıcı kayıt bırakır, WhatsApp mesajı kaybolsa bile sipariş kaybolmaz.
 */
export async function createOrderRequest(input: CreateOrderRequestInput): Promise<CreateOrderRequestResult> {
  const parsed = createOrderRequestSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Geçersiz form verisi" };
  }
  const data = parsed.data;

  const totalExclVat = data.items.reduce((sum, i) => sum + lineTotal(i.unitPriceExclVat, i.qty), 0);
  const totalInclVat = data.items.reduce(
    (sum, i) => sum + lineTotal(withVat(i.unitPriceExclVat, i.vatRate), i.qty),
    0
  );

  try {
    const [inserted] = await db
      .insert(orderRequests)
      .values({
        requestNo: `PENDING-${Date.now()}`, // id atandıktan sonra gerçek numarayla güncellenir
        customerName: data.customerName,
        companyName: data.companyName || null,
        phone: data.phone,
        email: data.email || null,
        note: data.note || null,
        totalExclVat,
        totalInclVat,
        status: "new",
      })
      .returning({ id: orderRequests.id });

    const year = new Date().getFullYear();
    const requestNo = `TL-${year}-${String(inserted.id).padStart(4, "0")}`;

    await db.update(orderRequests).set({ requestNo }).where(eq(orderRequests.id, inserted.id));

    await db.insert(orderRequestItems).values(
      data.items.map((item) => ({
        requestId: inserted.id,
        productId: item.productId,
        sku: item.sku,
        title: item.title,
        qty: item.qty,
        unitPrice: item.unitPriceExclVat,
        vatRate: item.vatRate,
      }))
    );

    return { ok: true, requestNo };
  } catch (err) {
    console.error("createOrderRequest başarısız:", err);
    return { ok: false, error: "Talep kaydedilemedi, lütfen tekrar deneyin." };
  }
}
