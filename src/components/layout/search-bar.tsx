"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Loader2, Search, X } from "lucide-react";
import { formatPrice } from "@/lib/price";
import { cn } from "@/lib/utils";

interface SearchCategoryHit {
  id: number;
  name: string;
  slug: string;
}

interface SearchProductHit {
  id: number;
  title: string;
  slug: string;
  sku: string;
  thumbnail: string | null;
  price: number;
}

interface SearchResponse {
  categories: SearchCategoryHit[];
  products: SearchProductHit[];
  totalCount: number;
}

/**
 * Header'daki debounce'lı öneri paneli. Kategori eşleşmeleri + ürün
 * eşleşmeleri + "tüm sonuçlar (N)" satırı gösterir. Bkz. /api/search.
 */
export function SearchBar({ className }: { className?: string }) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResponse | null>(null);

  useEffect(() => {
    const trimmed = query.trim();
    // 2 karakterden kısa sorguda hiçbir şey göstermiyoruz (render guard'ı
    // JSX'te zaten `result`u gizliyor); burada state sıfırlamaya gerek yok.
    // `loading` burada değil, onChange'de (kullanıcı etkileşimi anında) açılır —
    // effect gövdesinde senkron setState çağırmamak için (react-hooks/set-state-in-effect).
    if (trimmed.length < 2) return;

    const handle = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
        if (res.ok) {
          const data: SearchResponse = await res.json();
          setResult(data);
        }
      } catch {
        // Sessizce yut — arama önerisi ikincil bir özellik, hata kullanıcıyı bloklamamalı.
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => clearTimeout(handle);
  }, [query]);

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function goToResults(q: string) {
    setOpen(false);
    router.push(`/arama?q=${encodeURIComponent(q)}`);
  }

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (query.trim()) goToResults(query.trim());
        }}
        className="relative"
      >
        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2" />
        <input
          type="search"
          value={query}
          onChange={(e) => {
            const value = e.target.value;
            setQuery(value);
            setLoading(value.trim().length >= 2);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Ürün, kategori veya SKU ara…"
          aria-label="Ürün ara"
          className="border-line bg-surface text-ink placeholder:text-muted-foreground focus-visible:ring-ring/40 h-11 w-full rounded-xl border pr-10 pl-10 text-sm outline-none focus-visible:ring-3"
        />
        {loading ? (
          <Loader2 className="text-muted-foreground absolute top-1/2 right-3.5 size-4 -translate-y-1/2 animate-spin" />
        ) : query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResult(null);
            }}
            aria-label="Aramayı temizle"
            className="text-muted-foreground hover:text-ink absolute top-1/2 right-3 -translate-y-1/2 p-1"
          >
            <X className="size-4" />
          </button>
        ) : null}
      </form>

      {open && query.trim().length >= 2 && result && (
        <div className="border-line bg-surface shadow-card-hover absolute top-full left-0 z-50 mt-2 w-full overflow-hidden rounded-2xl border">
          {result.categories.length === 0 && result.products.length === 0 ? (
            <div className="text-muted-foreground p-5 text-sm">
              <p>&ldquo;{query}&rdquo; için sonuç bulunamadı.</p>
              <p className="mt-1">
                <Link href="/iletisim" className="text-primary font-medium hover:underline">
                  WhatsApp&apos;tan sorabilirsiniz →
                </Link>
              </p>
            </div>
          ) : (
            <>
              {result.categories.length > 0 && (
                <div className="border-line border-b p-2">
                  <p className="text-muted-foreground px-3 py-1.5 text-xs font-medium tracking-wide uppercase">
                    Kategoriler
                  </p>
                  {result.categories.map((c) => (
                    <Link
                      key={c.id}
                      href={`/kategori/${c.slug}`}
                      onClick={() => setOpen(false)}
                      className="hover:bg-sand block rounded-lg px-3 py-2 text-sm"
                    >
                      {c.name}
                    </Link>
                  ))}
                </div>
              )}
              {result.products.length > 0 && (
                <div className="p-2">
                  <p className="text-muted-foreground px-3 py-1.5 text-xs font-medium tracking-wide uppercase">
                    Ürünler
                  </p>
                  {result.products.map((p) => (
                    <Link
                      key={p.id}
                      href={`/urun/${p.slug}`}
                      onClick={() => setOpen(false)}
                      className="hover:bg-sand flex items-center gap-3 rounded-lg px-3 py-2"
                    >
                      <div className="bg-sand relative size-10 shrink-0 overflow-hidden rounded-lg">
                        {p.thumbnail && (
                          <Image src={p.thumbnail} alt="" fill sizes="40px" className="object-cover" />
                        )}
                      </div>
                      <span className="min-w-0 flex-1 truncate text-sm">{p.title}</span>
                      <span className="text-sm font-medium whitespace-nowrap">{formatPrice(p.price)}</span>
                    </Link>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => goToResults(query.trim())}
                className="border-line hover:bg-sand text-primary block w-full border-t px-4 py-3 text-left text-sm font-medium"
              >
                &ldquo;{query}&rdquo; için tüm sonuçlar ({result.totalCount})
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
