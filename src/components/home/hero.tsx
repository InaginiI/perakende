import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Hero({ whatsappUrl }: { whatsappUrl: string }) {
  return (
    <section className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div>
        <span className="bg-primary-100 text-primary-700 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold">
          Toptan Tedarik Platformu
        </span>
        <h1 className="font-heading mt-4 text-4xl leading-tight font-bold text-balance sm:text-5xl">
          İşletmeniz için <span className="text-primary-600">3000&apos;den fazla</span> ürün, tek adreste
        </h1>
        <p className="text-muted-foreground mt-4 max-w-md text-base leading-relaxed">
          Ambalaj, temizlik ve hijyen ürünlerinde koli bazlı fiyatlandırma ile toptan tedarik. Aradığınızı
          saniyeler içinde bulun, WhatsApp&apos;tan hızlıca sipariş verin.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Button size="xl" render={<Link href="/kategori" />}>
            Ürünlere Göz At <ArrowRight />
          </Button>
          <Button size="xl" variant="outline" render={<a href={whatsappUrl} target="_blank" rel="noopener noreferrer" />}>
            <MessageCircle /> WhatsApp&apos;tan Teklif Al
          </Button>
        </div>
      </div>

      <div className="relative mx-auto aspect-[4/3] w-full max-w-md lg:max-w-none">
        <div className="bg-sand absolute inset-0 overflow-hidden rounded-3xl">
          <Image src="/placeholders/temizlik-kimyasallari.svg" alt="" fill sizes="480px" className="object-cover" />
        </div>
        <div className="bg-surface shadow-card-hover border-line absolute -bottom-6 -left-6 flex items-center gap-3 rounded-2xl border p-4 sm:-left-10">
          <div className="bg-primary-100 relative size-12 shrink-0 overflow-hidden rounded-xl">
            <Image src="/placeholders/kagit-hijyen-urunleri.svg" alt="" fill sizes="48px" className="object-cover" />
          </div>
          <div>
            <p className="text-sm font-bold">3000+ Ürün</p>
            <p className="text-muted-foreground text-xs">Tüm kategorilerde stokta</p>
          </div>
        </div>
      </div>
    </section>
  );
}
