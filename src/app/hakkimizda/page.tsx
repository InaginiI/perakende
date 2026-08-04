import type { Metadata } from "next";
import { SITE_NAME } from "@/lib/constants";
import { CONTAINER_CLASS } from "@/lib/constants";
import { TrustStrip } from "@/components/home/trust-strip";

export const metadata: Metadata = { title: "Hakkımızda" };

export default function AboutPage() {
  return (
    <div className={`${CONTAINER_CLASS} flex flex-col gap-8 py-8`}>
      <div className="max-w-2xl">
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">Hakkımızda</h1>
        <p className="text-muted-foreground mt-4 text-sm leading-relaxed">
          {SITE_NAME}, ambalaj, temizlik ve hijyen ürünlerinde 3000&apos;den fazla ürünle işletmelere toptan tedarik
          sağlar. Koli bazlı fiyatlandırma ve net stok bilgisiyle tedarik sürecinizi kolaylaştırıyoruz.
        </p>
        <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
          Kafeler, marketler, catering firmaları ve kurumsal işletmelere hızlı teslimat ve WhatsApp üzerinden anlık
          destek sunuyoruz.
        </p>
      </div>
      <TrustStrip />
    </div>
  );
}
