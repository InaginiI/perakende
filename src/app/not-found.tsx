import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CONTAINER_CLASS } from "@/lib/constants";

export default function NotFound() {
  return (
    <div className={`${CONTAINER_CLASS} flex flex-col items-center gap-4 py-24 text-center`}>
      <PackageSearch className="text-muted-foreground size-12 opacity-40" />
      <h1 className="font-heading text-3xl font-bold">Sayfa Bulunamadı</h1>
      <p className="text-muted-foreground max-w-sm text-sm">
        Aradığınız sayfa kaldırılmış ya da hiç var olmamış olabilir. Ürünlere göz atabilir ya da bizimle iletişime
        geçebilirsiniz.
      </p>
      <div className="mt-2 flex gap-3">
        <Button render={<Link href="/" />}>Ana Sayfaya Dön</Button>
        <Button variant="outline" render={<Link href="/kategori" />}>
          Ürünlere Göz At
        </Button>
      </div>
    </div>
  );
}
