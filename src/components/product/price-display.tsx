import { discountPercent, formatPrice, unitPrice, withVat } from "@/lib/price";
import { UNIT_LABELS } from "@/lib/constants";

interface PriceDisplayProps {
  price: number;
  listPrice: number | null;
  vatRate: number;
  unit: string;
  unitsPerCase: number;
  /** Kart görünümünde daha kompakt; detay sayfasında tam boy. */
  size?: "sm" | "lg";
}

/**
 * Tek fiyat kaynağı olan src/lib/price.ts üzerinden KDV hariç/dahil çift
 * fiyat + varsa indirim yüzdesi gösterir. Toptancı müşteri koli fiyatının
 * yanında birim (adet) fiyatını da görmek ister.
 */
export function PriceDisplay({ price, listPrice, vatRate, unit, unitsPerCase, size = "sm" }: PriceDisplayProps) {
  const discount = discountPercent(price, listPrice);
  const perUnit = unitsPerCase > 1 ? unitPrice(price, unitsPerCase) : null;
  const unitLabel = UNIT_LABELS[unit] ?? unit;

  // Kart görünümünde (sm) satır sayısı her zaman sabit olmalı — kartların
  // içerik uzunluğuna göre boy değiştirmemesi için (indirim/koli-içi bilgisi
  // olsun olmasın hep 2 satır). Tam döküm yalnızca detay sayfasında (lg).
  if (size === "sm") {
    return (
      <div className="flex flex-col gap-0.5">
        <div className="flex items-baseline gap-1.5 overflow-hidden whitespace-nowrap">
          {listPrice && discount ? (
            <span className="text-muted-foreground shrink-0 text-xs line-through">{formatPrice(listPrice)}</span>
          ) : null}
          <span className="truncate text-base font-bold">{formatPrice(price)}</span>
          <span className="text-muted-foreground shrink-0 text-xs">/ {unitLabel}</span>
        </div>
        <p className="text-muted-foreground truncate text-xs">{formatPrice(withVat(price, vatRate))} KDV dahil</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex flex-wrap items-baseline gap-1.5">
        {listPrice && discount ? (
          <span className="text-muted-foreground text-xs line-through">{formatPrice(listPrice)}</span>
        ) : null}
        <span className="text-2xl font-bold">{formatPrice(price)}</span>
        <span className="text-muted-foreground text-xs">/ {unitLabel}</span>
        {discount ? (
          <span className="bg-terracotta text-terracotta-foreground rounded-md px-1.5 py-0.5 text-[11px] font-semibold">
            %{discount}
          </span>
        ) : null}
      </div>
      <p className="text-muted-foreground text-xs">{formatPrice(withVat(price, vatRate))} KDV dahil</p>
      {perUnit ? (
        <p className="text-muted-foreground text-xs">
          Birim fiyat: {formatPrice(perUnit)} / adet · Koli içi {unitsPerCase.toLocaleString("tr-TR")} adet
        </p>
      ) : null}
    </div>
  );
}
