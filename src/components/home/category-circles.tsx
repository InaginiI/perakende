import Link from "next/link";
import Image from "next/image";
import type { Category } from "@/db/schema";

/**
 * Dairesel kategori kartları — görsel referanslardaki (design-reference/*.jpg)
 * "Featured Categories" düzeni. Ana sayfadan gezinmenin en hızlı yolu.
 */
export function CategoryCircles({ categories }: { categories: Category[] }) {
  return (
    <div className="flex gap-5 overflow-x-auto pb-2 sm:grid sm:grid-cols-4 sm:gap-6 sm:overflow-visible lg:grid-cols-8">
      {categories.map((cat) => (
        <Link
          key={cat.slug}
          href={`/kategori/${cat.slug}`}
          className="group flex w-20 shrink-0 flex-col items-center gap-2 text-center sm:w-auto"
        >
          <span className="bg-sand group-hover:bg-primary-100 relative block size-20 overflow-hidden rounded-full transition-colors sm:size-24">
            <Image src={`/placeholders/${cat.slug}.svg`} alt="" fill sizes="96px" className="object-cover" />
          </span>
          <span className="line-clamp-2 text-xs font-medium sm:text-sm">{cat.name}</span>
        </Link>
      ))}
    </div>
  );
}
