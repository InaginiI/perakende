import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({ clearFiltersHref }: { clearFiltersHref: string }) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <PackageSearch className="text-muted-foreground size-10 opacity-40" />
      <p className="font-medium">Bu filtrelerle ürün bulunamadı.</p>
      <p className="text-muted-foreground max-w-sm text-sm">
        Filtreleri temizleyip tekrar deneyin ya da aradığınız ürünü WhatsApp&apos;tan sorun.
      </p>
      <div className="mt-2 flex gap-3">
        <Button variant="outline" render={<Link href={clearFiltersHref} />}>
          Filtreleri Temizle
        </Button>
        <Button render={<Link href="/iletisim" />}>WhatsApp&apos;tan Sor</Button>
      </div>
    </div>
  );
}
