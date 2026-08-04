import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// ---------------------------------------------------------------------------
// Ortak yardımcılar
// ---------------------------------------------------------------------------

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

// ---------------------------------------------------------------------------
// Kategoriler — self-referencing ağaç + materialized path
// path: "/1/14/57/" biçiminde. Alt ağacı tek `LIKE 'path%'` ile çekmek için.
// ---------------------------------------------------------------------------

export const categories = pgTable(
  "categories",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    description: text("description"),
    imageUrl: text("image_url"),
    icon: text("icon"),
    parentId: integer("parent_id").references((): AnyPgColumn => categories.id, {
      onDelete: "set null",
    }),
    path: text("path").notNull().default("/"),
    depth: smallint("depth").notNull().default(0),
    sortOrder: integer("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    productCount: integer("product_count").notNull().default(0),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("categories_slug_idx").on(table.slug),
    index("categories_parent_id_idx").on(table.parentId),
    index("categories_path_idx").on(table.path),
  ]
);

// ---------------------------------------------------------------------------
// Markalar
// ---------------------------------------------------------------------------

export const brands = pgTable(
  "brands",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    name: text("name").notNull(),
    slug: text("slug").notNull(),
    logoUrl: text("logo_url"),
    isActive: boolean("is_active").notNull().default(true),
    ...timestamps,
  },
  (table) => [uniqueIndex("brands_slug_idx").on(table.slug)]
);

// ---------------------------------------------------------------------------
// Ürünler
// Tüm parasal alanlar KURUŞ cinsinden integer'dır (float yuvarlama hatası
// olmasın diye). Formatlama tek noktadan: src/lib/price.ts
// ---------------------------------------------------------------------------

export const productUnitEnum = pgEnum("product_unit", [
  "adet",
  "koli",
  "paket",
  "kg",
  "rulo",
  "top",
]);

export const stockStatusEnum = pgEnum("stock_status", [
  "in_stock",
  "low",
  "out",
  "on_order",
]);

export const products = pgTable(
  "products",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),

    // Kimlik
    sku: text("sku").notNull(),
    barcode: text("barcode"),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    shortDescription: text("short_description"),
    description: text("description"),

    // İlişki
    categoryId: integer("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    brandId: integer("brand_id").references(() => brands.id, { onDelete: "set null" }),

    // Fiyat — kuruş, KDV HARİÇ saklanır
    price: integer("price").notNull(), // satış fiyatı (kuruş, KDV hariç)
    listPrice: integer("list_price"), // üstü çizili "eski fiyat" (kuruş, KDV hariç)
    vatRate: smallint("vat_rate").notNull().default(20), // 1 | 10 | 20

    // B2B birim — "asıl birim koli"
    unit: productUnitEnum("unit").notNull().default("adet"),
    unitsPerCase: integer("units_per_case").notNull().default(1), // koli içi adet
    minOrderQty: integer("min_order_qty").notNull().default(1), // minimum sipariş adedi
    orderStep: integer("order_step").notNull().default(1), // sipariş adımı (katları)

    // Stok
    stock: integer("stock").notNull().default(0),
    stockStatus: stockStatusEnum("stock_status").notNull().default("in_stock"),

    // Medya
    images: jsonb("images").$type<string[]>().notNull().default([]),
    thumbnail: text("thumbnail"),

    // Vitrin
    isFeatured: boolean("is_featured").notNull().default(false),
    isNew: boolean("is_new").notNull().default(false),
    isBestseller: boolean("is_bestseller").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),

    // Detay sayfası spec tablosu (filtrelenemeyen serbest özellikler)
    specJson: jsonb("spec_json").$type<Record<string, string>>().default({}),

    // Türkçe normalizasyonlu arama sütunu — bkz. migration 0000
    // (pg_trgm + tr_normalize fonksiyonu). Uygulama kodu bu sütuna hiç yazmaz,
    // Postgres GENERATED ALWAYS AS ... STORED ile kendisi hesaplar. Postgres'te
    // generated column ifadesi düz SQL sütun adlarıyla yazılır (tablo henüz
    // tanımlanırken kendi kendine referans veremeyeceği için).
    searchVector: text("search_vector").generatedAlwaysAs(
      sql`tr_normalize(title || ' ' || sku || ' ' || coalesce(short_description, ''))`
    ),

    // SEO
    metaTitle: text("meta_title"),
    metaDescription: text("meta_description"),

    ...timestamps,
  },
  (table) => [
    uniqueIndex("products_sku_idx").on(table.sku),
    uniqueIndex("products_slug_idx").on(table.slug),
    index("products_category_id_idx").on(table.categoryId),
    index("products_brand_id_idx").on(table.brandId),
    index("products_price_idx").on(table.price),
    index("products_active_featured_idx").on(table.isActive, table.isFeatured),
    index("products_search_trgm_idx").using("gin", sql`${table.searchVector} gin_trgm_ops`),
  ]
);

// ---------------------------------------------------------------------------
// Ürün özellikleri — filtrelenebilir key/value çiftleri (ebat, hacim, renk…)
// spec_json'dan ayrı: spec_json sadece detay sayfasındaki tablo için,
// bu tablo ise katalog filtrelerinde WHERE'e girebilsin diye.
// ---------------------------------------------------------------------------

export const productAttributes = pgTable(
  "product_attributes",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    key: text("key").notNull(), // "Ebat"
    value: text("value").notNull(), // "30x40 cm"
    isFilterable: boolean("is_filterable").notNull().default(true),
  },
  (table) => [
    index("product_attributes_product_id_idx").on(table.productId),
    index("product_attributes_key_value_idx").on(table.key, table.value),
  ]
);

// ---------------------------------------------------------------------------
// Sipariş talepleri — WhatsApp/telefon akışı için "kayıt bırakan sepet".
// Ödeme entegrasyonu yok; talep DB'ye yazılır, WhatsApp'a talep no + özet gider.
// ---------------------------------------------------------------------------

export const orderRequestStatusEnum = pgEnum("order_request_status", [
  "new",
  "contacted",
  "closed",
]);

export const orderRequests = pgTable(
  "order_requests",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    requestNo: text("request_no").notNull(), // ör. "TL-2026-0042"
    customerName: text("customer_name").notNull(),
    companyName: text("company_name"),
    phone: text("phone").notNull(),
    email: text("email"),
    note: text("note"),
    totalExclVat: integer("total_excl_vat").notNull(), // kuruş
    totalInclVat: integer("total_incl_vat").notNull(), // kuruş
    status: orderRequestStatusEnum("status").notNull().default("new"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex("order_requests_request_no_idx").on(table.requestNo)]
);

export const orderRequestItems = pgTable(
  "order_request_items",
  {
    id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
    requestId: integer("request_id")
      .notNull()
      .references(() => orderRequests.id, { onDelete: "cascade" }),
    productId: integer("product_id").references(() => products.id, { onDelete: "set null" }),
    // Sipariş anındaki değerlerin anlık görüntüsü — ürün sonradan değişse/silinse bile
    // talep kaydı doğru kalsın diye.
    sku: text("sku").notNull(),
    title: text("title").notNull(),
    qty: integer("qty").notNull(),
    unitPrice: integer("unit_price").notNull(), // kuruş, KDV hariç
    vatRate: smallint("vat_rate").notNull(),
  },
  (table) => [index("order_request_items_request_id_idx").on(table.requestId)]
);

// ---------------------------------------------------------------------------
// Site ayarları — kargo limiti, havale iskontosu, iletişim bilgileri.
// Tek satırlık ayar tablosu (id sabit 1) hardcode yerine.
// ---------------------------------------------------------------------------

export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  whatsappNumber: text("whatsapp_number").notNull(),
  phoneDisplay: text("phone_display").notNull(),
  freeShippingThreshold: integer("free_shipping_threshold").notNull(), // kuruş
  transferDiscountRate: smallint("transfer_discount_rate").notNull().default(0), // %
  announcementText: text("announcement_text"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// Tipler
// ---------------------------------------------------------------------------

export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Brand = typeof brands.$inferSelect;
export type NewBrand = typeof brands.$inferInsert;
export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
export type ProductAttribute = typeof productAttributes.$inferSelect;
export type OrderRequest = typeof orderRequests.$inferSelect;
export type NewOrderRequest = typeof orderRequests.$inferInsert;
export type OrderRequestItem = typeof orderRequestItems.$inferSelect;
export type NewOrderRequestItem = typeof orderRequestItems.$inferInsert;
export type SiteSettings = typeof siteSettings.$inferSelect;
