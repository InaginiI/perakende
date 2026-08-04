"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { CategoryNode } from "@/db/queries/categories";
import { getCategoryIcon } from "@/lib/icon-map";
import { cn } from "@/lib/utils";

/**
 * Desktop mega menü. Tek açılışta İKİ seviye birden görünür (ana kategoriye
 * tıklamadan alt kategoriler okunur) — referans sitelerdeki "tıkla → bekle →
 * tıkla" zincirini kırmak için. Sağda kategorinin görseli, menüyü ferah tutar.
 *
 * Açılır panel, üzerine gelinen düğmenin kendi konteynerine göre (nav'ın
 * tamamına göre değil) konumlanır — böylece her zaman ilgili kategorinin
 * altında açılır, sabit şekilde sola yaslanmaz.
 */
export function MegaMenu({ categories }: { categories: CategoryNode[] }) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  function open(slug: string) {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenSlug(slug);
  }
  function scheduleClose() {
    closeTimer.current = setTimeout(() => setOpenSlug(null), 120);
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpenSlug(null);
    }
    function onClickOutside(e: MouseEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenSlug(null);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  return (
    <div ref={navRef} className="relative" onMouseLeave={scheduleClose}>
      <nav className="flex items-center gap-1">
        {categories.map((cat, index) => {
          const Icon = getCategoryIcon(cat.icon);
          const isOpen = openSlug === cat.slug;
          // Sağdaki son iki kategori panelini sağa yaslıyoruz ki 560px'lik
          // panel container'ın dışına taşıp kesilmesin.
          const alignRight = index >= categories.length - 2;

          return (
            <div key={cat.slug} className="relative">
              <button
                type="button"
                onMouseEnter={() => open(cat.slug)}
                onClick={() => setOpenSlug(isOpen ? null : cat.slug)}
                aria-expanded={isOpen}
                className={cn(
                  "hover:bg-sand flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isOpen && "bg-sand"
                )}
              >
                <Icon className="text-primary-600 size-4" />
                {cat.name}
                <ChevronDown className={cn("size-3.5 opacity-60 transition-transform", isOpen && "rotate-180")} />
              </button>

              {isOpen && (
                <div
                  onMouseEnter={() => open(cat.slug)}
                  className={cn(
                    "border-line bg-surface shadow-card-hover absolute top-full z-40 mt-2 w-[560px] overflow-hidden rounded-2xl border",
                    alignRight ? "right-0" : "left-0"
                  )}
                >
                  <div className="grid grid-cols-[1fr_200px]">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 p-4">
                      {cat.children.map((child) => (
                        <Link
                          key={child.slug}
                          href={`/kategori/${cat.slug}/${child.slug}`}
                          onClick={() => setOpenSlug(null)}
                          className="hover:bg-sand hover:text-primary-700 rounded-lg px-3 py-2 text-sm"
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                    <Link
                      href={`/kategori/${cat.slug}`}
                      onClick={() => setOpenSlug(null)}
                      className="bg-sand group relative flex flex-col justify-end p-4"
                    >
                      <Image
                        src={`/placeholders/${cat.slug}.svg`}
                        alt=""
                        fill
                        sizes="200px"
                        className="object-cover opacity-90"
                      />
                      <span className="relative flex items-center gap-1 text-sm font-medium">
                        Tümünü gör
                        <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}
