"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

function getRemaining(target: number) {
  const diff = Math.max(target - Date.now(), 0);
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    minutes: Math.floor((diff / 60_000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

/**
 * Geri sayımlı fırsat bloğu. Hedef zaman yalnızca client'ta hesaplanır
 * (SSR/CSR hydration uyuşmazlığı olmasın diye) — mount öncesi sabit "--" gösterilir.
 */
export function DealCountdown() {
  const [remaining, setRemaining] = useState<ReturnType<typeof getRemaining> | null>(null);

  useEffect(() => {
    const target = Date.now() + 3 * 86_400_000 + 6 * 3_600_000; // ~3 gün 6 saat
    const tick = () => setRemaining(getRemaining(target));
    // İlk değeri de bir callback içinden (setTimeout 0) set ediyoruz — effect
    // gövdesinde senkron setState çağırmamak için (react-hooks/set-state-in-effect).
    const immediate = setTimeout(tick, 0);
    const interval = setInterval(tick, 1000);
    return () => {
      clearTimeout(immediate);
      clearInterval(interval);
    };
  }, []);

  const units: [string, number | null][] = [
    ["Gün", remaining?.days ?? null],
    ["Saat", remaining?.hours ?? null],
    ["Dakika", remaining?.minutes ?? null],
    ["Saniye", remaining?.seconds ?? null],
  ];

  return (
    <div className="bg-primary-900 relative overflow-hidden rounded-3xl px-6 py-10 sm:px-10">
      <div className="relative flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-primary-200 text-xs font-semibold tracking-wide uppercase">Sınırlı Süre</span>
          <h3 className="font-heading mt-2 text-2xl font-bold text-white sm:text-3xl">Bu Haftaya Özel Fırsatlar</h3>
          <p className="text-primary-200 mt-2 max-w-md text-sm">
            İndirimli ürünler tükenmeden koli bazlı fiyatlarla stoğunuzu tamamlayın.
          </p>
          <Button render={<Link href="/kategori" />} variant="secondary" className="mt-4 w-fit">
            Fırsatları Gör <ArrowRight />
          </Button>
        </div>

        <div className="flex gap-3">
          {units.map(([label, val]) => (
            <div key={label} className="bg-primary-800 flex w-16 flex-col items-center rounded-xl py-3">
              <span className="font-heading text-xl font-bold text-white tabular-nums">
                {val === null ? "--" : String(val).padStart(2, "0")}
              </span>
              <span className="text-primary-300 text-[11px]">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
