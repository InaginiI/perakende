import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { getOrderRequestByNo } from "@/db/queries/order-requests";
import { CONTAINER_CLASS, UNIT_LABELS } from "@/lib/constants";
import { formatPrice, withVat } from "@/lib/price";
import { Button } from "@/components/ui/button";

interface PageProps {
  params: Promise<{ requestNo: string }>;
}

export const metadata: Metadata = { title: "Talep Özeti" };

export default async function OrderRequestPage({ params }: PageProps) {
  const { requestNo } = await params;
  const result = await getOrderRequestByNo(requestNo);
  if (!result) notFound();

  const { request, items } = result;

  return (
    <div className={`${CONTAINER_CLASS} mx-auto max-w-2xl py-10`}>
      <div className="flex flex-col items-center gap-2 text-center">
        <CheckCircle2 className="text-success size-10" />
        <h1 className="font-heading text-2xl font-bold">Talep #{request.requestNo}</h1>
        <p className="text-muted-foreground text-sm">
          {request.customerName}{request.companyName && ` · ${request.companyName}`} adına alındı. Ekibimiz en kısa
          sürede WhatsApp/telefon üzerinden dönüş yapacaktır.
        </p>
      </div>

      <div className="border-line bg-surface mt-8 divide-y divide-solid rounded-2xl border">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
            <div className="min-w-0">
              <p className="truncate font-medium">{item.title}</p>
              <p className="text-muted-foreground text-xs">
                {item.sku} · {item.qty} {UNIT_LABELS["adet"]}
              </p>
            </div>
            <p className="shrink-0 font-medium">{formatPrice(withVat(item.unitPrice, item.vatRate) * item.qty)}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-col items-end gap-1 text-sm">
        <p className="text-muted-foreground">Ara toplam (KDV hariç): {formatPrice(request.totalExclVat)}</p>
        <p className="text-lg font-bold">Genel toplam (KDV dahil): {formatPrice(request.totalInclVat)}</p>
      </div>

      <div className="mt-8 flex justify-center">
        <Button render={<Link href="/kategori" />}>Alışverişe Devam Et</Button>
      </div>
    </div>
  );
}
