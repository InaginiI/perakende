/**
 * Sadelik kuralı: kartta en fazla 1 rozet (öncelik: İndirim > Yeni > Çok Satan).
 * Üç rozet birden asla gösterilmez — bkz. plan "Sadelik kuralları".
 */
export function ProductBadge({
  hasDiscount,
  isNew,
  isBestseller,
}: {
  hasDiscount: boolean;
  isNew: boolean;
  isBestseller: boolean;
}) {
  const label = hasDiscount ? "İndirim" : isNew ? "Yeni" : isBestseller ? "Çok Satan" : null;
  if (!label) return null;

  const isTerracotta = hasDiscount;

  return (
    <span
      className={
        isTerracotta
          ? "bg-terracotta text-terracotta-foreground absolute top-2 left-2 rounded-full px-2 py-0.5 text-[11px] font-semibold"
          : "bg-primary-800 text-primary-50 absolute top-2 left-2 rounded-full px-2 py-0.5 text-[11px] font-semibold"
      }
    >
      {label}
    </span>
  );
}
