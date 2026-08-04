import { DEFAULT_PAGE_SIZE, DEFAULT_SORT, type SortValue, SORT_OPTIONS } from "./constants";

/**
 * Next.js App Router'da `searchParams` sunucu bileşenine hazır obje olarak
 * (await edildikten sonra) gelir. Bu dosya o objeyi tip güvenli bir
 * CatalogFilters'a çevirir ve tersini (filtre -> URL) üretir. Kategori/marka
 * filtreleri URL'de tutulur ki link paylaşılabilsin ve geri tuşu çalışsın.
 */

export type RawSearchParams = Record<string, string | string[] | undefined>;

export interface CatalogFilters {
  brands: string[];
  stock: string[];
  priceMin?: number; // kuruş
  priceMax?: number; // kuruş
  attrs: Record<string, string[]>;
  sort: SortValue;
  page: number;
  perPage: number;
  view: "grid" | "list";
  q?: string;
}

const ATTR_PREFIX = "ozellik-";

function toArray(value: string | string[] | undefined): string[] {
  if (!value) return [];
  const list = Array.isArray(value) ? value : value.split(",");
  return list.map((v) => v.trim()).filter(Boolean);
}

function toIntOrUndefined(value: string | string[] | undefined): number | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return undefined;
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : undefined;
}

/** URL'de fiyat TL cinsindendir (paylaşılabilir/okunabilir olsun diye); DB'de kuruş. */
function tlToKurusOrUndefined(value: string | string[] | undefined): number | undefined {
  const tl = toIntOrUndefined(value);
  return tl === undefined ? undefined : tl * 100;
}

export function parseCatalogFilters(searchParams: RawSearchParams): CatalogFilters {
  const attrs: Record<string, string[]> = {};
  for (const [key, value] of Object.entries(searchParams)) {
    if (key.startsWith(ATTR_PREFIX)) {
      const attrKey = key.slice(ATTR_PREFIX.length);
      const values = toArray(value);
      if (values.length) attrs[attrKey] = values;
    }
  }

  const sortRaw = Array.isArray(searchParams.sirala) ? searchParams.sirala[0] : searchParams.sirala;
  const sort = (SORT_OPTIONS.find((o) => o.value === sortRaw)?.value ?? DEFAULT_SORT) as SortValue;

  const pageRaw = toIntOrUndefined(searchParams.sayfa);
  const perPageRaw = toIntOrUndefined(searchParams.adet);

  const viewRaw = Array.isArray(searchParams.gorunum) ? searchParams.gorunum[0] : searchParams.gorunum;

  return {
    brands: toArray(searchParams.marka),
    stock: toArray(searchParams.stok),
    priceMin: tlToKurusOrUndefined(searchParams.fiyatMin),
    priceMax: tlToKurusOrUndefined(searchParams.fiyatMax),
    attrs,
    sort,
    page: pageRaw && pageRaw > 0 ? pageRaw : 1,
    perPage: perPageRaw && perPageRaw > 0 ? perPageRaw : DEFAULT_PAGE_SIZE,
    view: viewRaw === "liste" ? "list" : "grid",
    q: typeof searchParams.q === "string" ? searchParams.q : undefined,
  };
}

/** Mevcut filtreleri URLSearchParams'a çevirir (sayfa linkleri/paylaşım için). */
export function filtersToSearchParams(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.brands.length) params.set("marka", filters.brands.join(","));
  if (filters.stock.length) params.set("stok", filters.stock.join(","));
  if (filters.priceMin !== undefined) params.set("fiyatMin", String(Math.round(filters.priceMin / 100)));
  if (filters.priceMax !== undefined) params.set("fiyatMax", String(Math.round(filters.priceMax / 100)));
  for (const [key, values] of Object.entries(filters.attrs)) {
    if (values.length) params.set(`${ATTR_PREFIX}${key}`, values.join(","));
  }
  if (filters.sort !== DEFAULT_SORT) params.set("sirala", filters.sort);
  if (filters.page > 1) params.set("sayfa", String(filters.page));
  if (filters.perPage !== DEFAULT_PAGE_SIZE) params.set("adet", String(filters.perPage));
  if (filters.view === "list") params.set("gorunum", "liste");
  if (filters.q) params.set("q", filters.q);

  return params;
}

/** Bir alt kategori/marka/stok değerini seçili filtre listesinde açıp kapatır. */
export function toggleValue(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

/**
 * Filtreye tek bir değişiklik uygulayıp yeni query string'i döner. Sayfa
 * numarası, filtre değiştiğinde her zaman 1'e sıfırlanır (page dışındaki
 * bir alan değiştiyse).
 */
export function withFilterChange(
  filters: CatalogFilters,
  change: Partial<CatalogFilters>
): string {
  const resetPage = !("page" in change);
  const next: CatalogFilters = {
    ...filters,
    ...change,
    page: resetPage ? 1 : (change.page ?? filters.page),
  };
  return filtersToSearchParams(next).toString();
}

/** Aktif filtre çipleri için insan-okur liste üretir: {key, label, clearHref}. */
export interface ActiveFilterChip {
  key: string;
  label: string;
  clear: CatalogFilters;
}

export function activeFilterChips(
  filters: CatalogFilters,
  brandLabels: Record<string, string>,
  stockLabels: Record<string, string>
): ActiveFilterChip[] {
  const chips: ActiveFilterChip[] = [];

  for (const brand of filters.brands) {
    chips.push({
      key: `marka-${brand}`,
      label: brandLabels[brand] ?? brand,
      clear: { ...filters, brands: filters.brands.filter((b) => b !== brand), page: 1 },
    });
  }
  for (const stock of filters.stock) {
    chips.push({
      key: `stok-${stock}`,
      label: stockLabels[stock] ?? stock,
      clear: { ...filters, stock: filters.stock.filter((s) => s !== stock), page: 1 },
    });
  }
  if (filters.priceMin !== undefined || filters.priceMax !== undefined) {
    chips.push({
      key: "fiyat",
      label: "Fiyat aralığı",
      clear: { ...filters, priceMin: undefined, priceMax: undefined, page: 1 },
    });
  }
  for (const [attrKey, values] of Object.entries(filters.attrs)) {
    for (const value of values) {
      chips.push({
        key: `${attrKey}-${value}`,
        label: `${attrKey}: ${value}`,
        clear: {
          ...filters,
          attrs: { ...filters.attrs, [attrKey]: values.filter((v) => v !== value) },
          page: 1,
        },
      });
    }
  }

  return chips;
}

export const CLEAR_ALL_FILTERS: CatalogFilters = {
  brands: [],
  stock: [],
  priceMin: undefined,
  priceMax: undefined,
  attrs: {},
  sort: DEFAULT_SORT,
  page: 1,
  perPage: DEFAULT_PAGE_SIZE,
  view: "grid",
  q: undefined,
};
