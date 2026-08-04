/** Sepet satırı — Zustand store'da localStorage'a persist edilen minimal anlık görüntü. */
export interface CartItem {
  productId: number;
  sku: string;
  slug: string;
  title: string;
  thumbnail: string | null;
  unit: string;
  unitsPerCase: number;
  minOrderQty: number;
  orderStep: number;
  /** KDV hariç birim fiyat (kuruş). Koli ise koli fiyatı, adet ise adet fiyatı. */
  unitPriceExclVat: number;
  vatRate: number;
  qty: number;
}
