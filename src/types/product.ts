/** Ürün kartı / liste satırı / sepet için ortak, budanmış ürün görünümü. */
export interface ProductCardData {
  id: number;
  sku: string;
  slug: string;
  title: string;
  thumbnail: string | null;
  price: number; // kuruş, KDV hariç
  listPrice: number | null; // kuruş, KDV hariç
  vatRate: number;
  unit: string;
  unitsPerCase: number;
  minOrderQty: number;
  orderStep: number;
  stock: number;
  stockStatus: string;
  isFeatured: boolean;
  isNew: boolean;
  isBestseller: boolean;
}
