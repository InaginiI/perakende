import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Category } from "@/db/schema";

/** Sayfayı boğmayan, yuvarlatılmış köşeli (rounded-3xl) 2'li promosyon bandı. */
export function PromoBanner({ categories }: { categories: [Category, Category] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      {categories.map((cat) => (
        <div key={cat.slug} className="bg-sand relative overflow-hidden rounded-3xl p-8">
          <Image
            src={`/placeholders/${cat.slug}.svg`}
            alt=""
            fill
            sizes="(min-width: 640px) 50vw, 100vw"
            className="object-cover opacity-25"
          />
          <div className="relative flex flex-col gap-3">
            <span className="text-primary-700 text-xs font-semibold tracking-wide uppercase">Kampanya</span>
            <h3 className="font-heading text-2xl font-bold text-balance">{cat.name} Ürünlerinde Toptan Fiyat</h3>
            <p className="text-muted-foreground text-sm">
              Koli bazlı fiyatlandırma ile stoğunuzu avantajlı şekilde tamamlayın.
            </p>
            <Button render={<Link href={`/kategori/${cat.slug}`} />} className="mt-2 w-fit">
              Alışverişe Başla <ArrowRight />
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
