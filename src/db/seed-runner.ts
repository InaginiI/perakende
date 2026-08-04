/**
 * Demo veri üretici mantığı — driver'dan bağımsız. Gerçek 3000 ürünlük
 * Excel/CSV içe aktarma Faz 2'de gelecek (bkz. plan). Burada ~40 kategori,
 * 12 marka, ~300 gerçekçi Türkçe ambalaj/temizlik/hijyen demo ürünü üretilir;
 * sorgu ve indeksler baştan 3000+ için yazıldığından bu veri yalnızca
 * tasarım/akış doğrulaması içindir.
 *
 * Bu dosya hangi Postgres sürücüsünün kullanıldığını bilmez — sadece bir
 * Drizzle `db` örneği alır. Üretimde src/db/seed.ts (neon-http) çağırır;
 * yerel doğrulamada aynı fonksiyon node-postgres ile de çağrılabilir.
 */
import { eq, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

type Unit = "adet" | "koli" | "paket" | "kg" | "rulo" | "top";
type SeedDb = PgDatabase<PgQueryResultHKT, typeof schema>;

// ---------------------------------------------------------------------------
// 1) Kategori ağacı — 8 ana kategori, ~33 alt kategori (~41 toplam)
// ---------------------------------------------------------------------------

interface CategorySeed {
  name: string;
  slug: string;
  icon: string; // lucide-react ikon adı
  children: { name: string; slug: string; icon: string }[];
}

const CATEGORY_TREE: CategorySeed[] = [
  {
    name: "Poşetler",
    slug: "posetler",
    icon: "ShoppingBag",
    children: [
      { name: "Çöp Poşetleri", slug: "cop-posetleri", icon: "Trash2" },
      { name: "Buzdolabı Poşetleri", slug: "buzdolabi-posetleri", icon: "Package" },
      { name: "Kilitli Poşetler", slug: "kilitli-posetler", icon: "Lock" },
      { name: "Sarf Poşetleri", slug: "sarf-posetleri", icon: "ShoppingBag" },
      { name: "Vakum Poşetleri", slug: "vakum-posetleri", icon: "PackageCheck" },
    ],
  },
  {
    name: "Bardak & Tabak",
    slug: "bardak-tabak",
    icon: "CupSoda",
    children: [
      { name: "Plastik Bardaklar", slug: "plastik-bardaklar", icon: "CupSoda" },
      { name: "Kağıt Bardaklar", slug: "kagit-bardaklar", icon: "Coffee" },
      { name: "Plastik Tabaklar", slug: "plastik-tabaklar", icon: "Circle" },
      { name: "Kağıt Tabaklar", slug: "kagit-tabaklar", icon: "Circle" },
      { name: "Çatal Bıçak Kaşık", slug: "catal-bicak-kasik", icon: "Utensils" },
    ],
  },
  {
    name: "Streç Film & Folyo",
    slug: "strec-film-folyo",
    icon: "PackageOpen",
    children: [
      { name: "Sanayi Tipi Streç Film", slug: "sanayi-tipi-strec-film", icon: "PackageOpen" },
      { name: "Sofra Streç Film", slug: "sofra-strec-film", icon: "PackageOpen" },
      { name: "Alüminyum Folyo", slug: "aluminyum-folyo", icon: "Layers" },
      { name: "Yağlı Kağıt", slug: "yagli-kagit", icon: "FileStack" },
    ],
  },
  {
    name: "Temizlik Kimyasalları",
    slug: "temizlik-kimyasallari",
    icon: "SprayCan",
    children: [
      { name: "Yüzey Temizleyiciler", slug: "yuzey-temizleyiciler", icon: "SprayCan" },
      { name: "Çamaşır Yıkama Ürünleri", slug: "camasir-yikama-urunleri", icon: "WashingMachine" },
      { name: "Bulaşık Yıkama Ürünleri", slug: "bulasik-yikama-urunleri", icon: "Droplet" },
      { name: "Dezenfektanlar", slug: "dezenfektanlar", icon: "ShieldCheck" },
      { name: "Zemin Temizleyiciler", slug: "zemin-temizleyiciler", icon: "SprayCan" },
    ],
  },
  {
    name: "Kağıt & Hijyen Ürünleri",
    slug: "kagit-hijyen-urunleri",
    icon: "Droplets",
    children: [
      { name: "Tuvalet Kağıdı", slug: "tuvalet-kagidi", icon: "Droplets" },
      { name: "Kağıt Havlu", slug: "kagit-havlu", icon: "Droplets" },
      { name: "Peçete", slug: "pecete", icon: "FileStack" },
      { name: "Islak Mendil", slug: "islak-mendil", icon: "Droplets" },
    ],
  },
  {
    name: "Eldiven & Koruyucu Ekipman",
    slug: "eldiven-koruyucu-ekipman",
    icon: "Hand",
    children: [
      { name: "Naylon Eldiven", slug: "naylon-eldiven", icon: "Hand" },
      { name: "Lateks Eldiven", slug: "lateks-eldiven", icon: "Hand" },
      { name: "Nitril Eldiven", slug: "nitril-eldiven", icon: "Hand" },
      { name: "Bone & Maske", slug: "bone-maske", icon: "ShieldCheck" },
    ],
  },
  {
    name: "Sızdırmaz & Alüminyum Kaplar",
    slug: "sizdirmaz-aluminyum-kaplar",
    icon: "Package",
    children: [
      { name: "Sızdırmaz Plastik Kaplar", slug: "sizdirmaz-plastik-kaplar", icon: "Package" },
      { name: "Alüminyum Kaplar", slug: "aluminyum-kaplar", icon: "Layers" },
      { name: "Kraft Kutular", slug: "kraft-kutular", icon: "PackageOpen" },
    ],
  },
  {
    name: "Endüstriyel Ekipman & Sarf",
    slug: "endustriyel-ekipman-sarf",
    icon: "Wrench",
    children: [
      { name: "Temizlik Ekipmanları", slug: "temizlik-ekipmanlari", icon: "Wrench" },
      { name: "Çöp Kovaları", slug: "cop-kovalari", icon: "Trash2" },
      { name: "Ambalaj Bantları", slug: "ambalaj-bantlari", icon: "Package2" },
    ],
  },
];

// ---------------------------------------------------------------------------
// 2) Markalar — kurgusal, toptan sektörüne uygun 12 marka adı
// ---------------------------------------------------------------------------

const BRANDS = [
  "Doğa Ambalaj",
  "Parlak Ev",
  "HijyenPro",
  "EkoPak",
  "TemizPlus",
  "Mavi Orman",
  "Sarmal Ambalaj",
  "First Class",
  "Renkli Nokta",
  "Güven Kimya",
  "Aslan Kağıt",
  "Bereket Ambalaj",
];

// ---------------------------------------------------------------------------
// 3) Ürünler — alt kategori başına ~9 ürün.
// Tuple: [başlık, birim, koliİçiAdet, fiyatKuruş(KDVhariç), kdv, indirimli?, attrKey?, attrValue?]
// ---------------------------------------------------------------------------

type ProductTuple = [string, Unit, number, number, 1 | 10 | 20, boolean, string?, string?];

const PRODUCTS_BY_SUBCATEGORY: Record<string, ProductTuple[]> = {
  "cop-posetleri": [
    ["Çöp Poşeti Jumbo 80x110 cm Siyah", "koli", 400, 42000, 20, true, "Ebat", "80x110 cm"],
    ["Çöp Poşeti Orta Boy 55x60 cm Siyah", "koli", 1000, 28500, 20, false, "Ebat", "55x60 cm"],
    ["Çöp Poşeti Küçük Boy 45x52 cm Siyah", "koli", 2000, 24000, 20, false, "Ebat", "45x52 cm"],
    ["Çöp Poşeti Jumbo 80x110 cm Yeşil", "koli", 400, 43500, 20, false, "Ebat", "80x110 cm"],
    ["Endüstriyel Çöp Torbası 100x150 cm", "koli", 200, 61000, 20, false, "Ebat", "100x150 cm"],
    ["Hastane Tipi Çöp Poşeti Sarı 70x90", "koli", 500, 55000, 20, true, "Ebat", "70x90 cm"],
    ["Kokusuz Çöp Poşeti Rulo 52x60 cm", "koli", 600, 31000, 20, false],
    ["Bahçe Tipi Çöp Torbası 120x160 cm", "koli", 150, 68000, 20, false, "Ebat", "120x160 cm"],
    ["Geri Dönüşümlü Çöp Poşeti Mavi 55x60", "koli", 1000, 30500, 20, false],
  ],
  "buzdolabi-posetleri": [
    ["Buzdolabı Poşeti Şeritli Küçük", "koli", 3000, 16500, 20, false],
    ["Buzdolabı Poşeti Şeritli Orta", "koli", 2000, 18500, 20, false],
    ["Buzdolabı Poşeti Şeritli Büyük", "koli", 1500, 21000, 20, true],
    ["Buzdolabı Poşeti Delikli Rulo", "koli", 2500, 15500, 20, false],
    ["Buzdolabı Poşeti Fermuarlı 1 Litre", "koli", 500, 26000, 20, false],
    ["Buzdolabı Poşeti Fermuarlı 3.5 Litre", "koli", 400, 32500, 20, false],
    ["Sebze Meyve Muhafaza Poşeti", "koli", 2000, 17500, 20, false],
    ["Buzdolabı Poşeti Şeffaf Mini Rulo", "koli", 4000, 14000, 20, false],
    ["Buzdolabı Poşeti Aromasız Katlanmış", "koli", 2000, 17500, 20, false],
  ],
  "kilitli-posetler": [
    ["Kilitli Poşet 8x12 cm", "koli", 5000, 19500, 20, false, "Ebat", "8x12 cm"],
    ["Kilitli Poşet 12x18 cm", "koli", 3000, 22500, 20, false, "Ebat", "12x18 cm"],
    ["Kilitli Poşet 16x24 cm", "koli", 2000, 26500, 20, true, "Ebat", "16x24 cm"],
    ["Kilitli Poşet 20x30 cm", "koli", 1500, 31000, 20, false, "Ebat", "20x30 cm"],
    ["Kilitli Poşet 25x35 cm", "koli", 1000, 35500, 20, false, "Ebat", "25x35 cm"],
    ["Şeritli Gıda Poşeti Küçük Boy", "koli", 4000, 18000, 20, false],
    ["Şeritli Gıda Poşeti Büyük Boy", "koli", 2000, 24000, 20, false],
    ["Baharat Poşeti Kilitli Mini", "koli", 6000, 16500, 20, false],
    ["Kilitli Poşet 30x40 cm", "koli", 800, 39500, 20, false, "Ebat", "30x40 cm"],
  ],
  "sarf-posetleri": [
    ["Kırtasiye Poşeti Şeffaf 25x35 cm", "koli", 2000, 21500, 20, false],
    ["Hediye Kesesi Kraft Küçük", "koli", 1000, 27500, 20, false],
    ["Hediye Kesesi Kraft Büyük", "koli", 500, 34000, 20, true],
    ["Baskılı Butik Poşeti Beyaz", "koli", 800, 29500, 20, false],
    ["Sarf Poşeti Şeffaf Rulo Mini", "koli", 3000, 17500, 20, false],
    ["Fatura Zarfı Şeffaf Poşet", "koli", 2500, 19000, 20, false],
    ["Ekmek Poşeti Kraft Uzun", "koli", 1500, 20500, 20, false],
    ["Pasta Kutusu Kraft Küçük", "koli", 300, 33500, 20, false],
    ["Baharat/Kuruyemiş Etiketli Poşet", "koli", 2500, 19500, 20, false],
  ],
  "vakum-posetleri": [
    ["Vakum Poşeti Pürüzlü 20x30 cm", "koli", 500, 38500, 20, false, "Ebat", "20x30 cm"],
    ["Vakum Poşeti Pürüzlü 25x35 cm", "koli", 400, 44500, 20, false, "Ebat", "25x35 cm"],
    ["Vakum Rulo 20 cm x 15 m", "rulo", 1, 8500, 20, false],
    ["Vakum Rulo 28 cm x 15 m", "rulo", 1, 10500, 20, true],
    ["Vakum Poşeti Gıdaya Uygun 30x40 cm", "koli", 300, 52000, 20, false, "Ebat", "30x40 cm"],
    ["Vakum Poşeti Şeffaf Jumbo 40x60 cm", "koli", 150, 61500, 20, false, "Ebat", "40x60 cm"],
    ["Vakum Rulo 15 cm x 15 m", "rulo", 1, 6500, 20, false],
    ["Vakum Poşeti Isıya Dayanıklı 35x45 cm", "koli", 250, 58500, 20, false, "Ebat", "35x45 cm"],
    ["Vakum Poşeti Dondurucuya Uygun Jumbo", "koli", 200, 55500, 20, true],
  ],
  "plastik-bardaklar": [
    ["Plastik Bardak 180 ml Şeffaf", "koli", 3000, 24500, 20, false, "Hacim", "180 ml"],
    ["Plastik Bardak 300 ml Şeffaf", "koli", 2500, 29500, 20, false, "Hacim", "300 ml"],
    ["Plastik Bardak 400 ml Şeffaf", "koli", 2000, 34500, 20, true, "Hacim", "400 ml"],
    ["Plastik Bardak 180 ml Renkli", "koli", 3000, 25500, 20, false, "Hacim", "180 ml"],
    ["Soğuk İçecek Bardağı 500 ml Kapaklı", "koli", 1000, 48500, 20, false, "Hacim", "500 ml"],
    ["Plastik Shot Bardağı 60 ml", "koli", 5000, 21500, 20, false, "Hacim", "60 ml"],
    ["Plastik Bardak Kapağı Düz", "koli", 3000, 18500, 20, false],
    ["Plastik Bardak Kapağı Pipetli", "koli", 3000, 20500, 20, false],
    ["Meşrubat Bardağı 650 ml Kapaklı", "koli", 800, 55000, 20, false, "Hacim", "650 ml"],
  ],
  "kagit-bardaklar": [
    ["Kağıt Bardak 6.5 oz Beyaz", "koli", 2000, 32500, 20, false, "Hacim", "180 ml"],
    ["Kağıt Bardak 8 oz Kraft", "koli", 1500, 37500, 20, true, "Hacim", "240 ml"],
    ["Kağıt Bardak 12 oz Kraft", "koli", 1000, 44500, 20, false, "Hacim", "350 ml"],
    ["Kağıt Çorba Kabı 500 ml Kapaklı", "koli", 500, 58500, 20, false, "Hacim", "500 ml"],
    ["Kağıt Bardak Baskılı Logo Alanlı 8 oz", "koli", 1000, 42500, 20, false],
    ["Kahve Bardağı Karton Kol (Sleeve)", "koli", 1000, 19500, 20, false],
    ["Kağıt Bardak Kapağı Beyaz", "koli", 2000, 22500, 20, false],
    ["Kağıt Bardak 4 oz Espresso", "koli", 2500, 27500, 20, false, "Hacim", "120 ml"],
    ["Dondurma Kağıt Kabı 200 ml", "koli", 1000, 34500, 20, false, "Hacim", "200 ml"],
  ],
  "plastik-tabaklar": [
    ["Plastik Tabak 18 cm Beyaz", "koli", 1000, 26500, 20, false, "Ebat", "18 cm"],
    ["Plastik Tabak 22 cm Beyaz", "koli", 800, 31500, 20, false, "Ebat", "22 cm"],
    ["Plastik Tabak Bölmeli 3 Gözlü", "koli", 500, 38500, 20, true],
    ["Plastik Kase 500 ml Kapaklı", "koli", 500, 41500, 20, false, "Hacim", "500 ml"],
    ["Plastik Kase 750 ml Kapaklı", "koli", 400, 47500, 20, false, "Hacim", "750 ml"],
    ["Sunum Tepsisi Plastik Dikdörtgen", "koli", 300, 52500, 20, false],
  ],
  "kagit-tabaklar": [
    ["Kağıt Tabak 18 cm Beyaz", "koli", 1000, 24500, 20, false, "Ebat", "18 cm"],
    ["Kağıt Tabak 23 cm Beyaz", "koli", 800, 29500, 20, false, "Ebat", "23 cm"],
    ["Kraft Kağıt Tabak Baskısız", "koli", 600, 27500, 20, false],
    ["Pasta Tabağı Kağıt Desenli", "koli", 500, 26500, 20, true],
    ["Kağıt Sunum Kabı Kare 15x15 cm", "koli", 400, 31500, 20, false],
  ],
  "catal-bicak-kasik": [
    ["Plastik Çatal Beyaz (100'lü)", "paket", 100, 9500, 20, false],
    ["Plastik Bıçak Beyaz (100'lü)", "paket", 100, 9500, 20, false],
    ["Plastik Kaşık Beyaz (100'lü)", "paket", 100, 8500, 20, false],
    ["Sofra Takımı 3'lü Set (Çatal-Bıçak-Kaşık)", "koli", 500, 41500, 20, true],
    ["Ahşap Çatal (100'lü)", "paket", 100, 14500, 20, false],
    ["Ahşap Kaşık (100'lü)", "paket", 100, 13500, 20, false],
    ["Plastik Tatlı Kaşığı Mini (100'lü)", "paket", 100, 7500, 20, false],
  ],
  "sanayi-tipi-strec-film": [
    ["Sanayi Tipi Streç Film 50 cm x 300 m (Makine)", "rulo", 1, 32500, 20, false, "Ebat", "50 cm x 300 m"],
    ["Sanayi Tipi Streç Film 50 cm x 1000 m (Makine)", "rulo", 1, 68500, 20, true, "Ebat", "50 cm x 1000 m"],
    ["El Tipi Streç Film 50 cm x 300 m", "koli", 6, 145000, 20, false, "Ebat", "50 cm x 300 m"],
    ["El Tipi Streç Film 45 cm x 260 m", "koli", 6, 128500, 20, false, "Ebat", "45 cm x 260 m"],
    ["Renkli Sanayi Streç Film Kırmızı", "rulo", 1, 35500, 20, false],
    ["Siyah Sanayi Streç Film 50 cm", "rulo", 1, 34500, 20, false],
  ],
  "sofra-strec-film": [
    ["Sofra Streç Film 30 cm x 300 m", "koli", 12, 98500, 20, false, "Ebat", "30 cm x 300 m"],
    ["Sofra Streç Film 45 cm x 300 m", "koli", 12, 124500, 20, true, "Ebat", "45 cm x 300 m"],
    ["Gıda Streç Filmi Mini Rulo 20 cm", "koli", 24, 76500, 20, false],
    ["Sofra Streç Film Kesme Kutulu 30 cm", "koli", 6, 61500, 20, false],
  ],
  "aluminyum-folyo": [
    ["Alüminyum Folyo 30 cm x 300 m", "koli", 8, 156500, 20, false, "Ebat", "30 cm x 300 m"],
    ["Alüminyum Folyo 45 cm x 150 m", "koli", 8, 148500, 20, false, "Ebat", "45 cm x 150 m"],
    ["Ev Tipi Alüminyum Folyo 30 cm x 8 m", "koli", 24, 42500, 20, true],
    ["Mangal Tipi Alüminyum Tabak (50'li)", "paket", 50, 38500, 20, false],
  ],
  "yagli-kagit": [
    ["Yağlı Kağıt 40 cm x 200 m", "rulo", 1, 24500, 20, false],
    ["Fırın Kağıdı Silikonlu 40x60 cm (500'lü)", "paket", 500, 68500, 20, true],
    ["Sandviç Sarma Kağıdı Kraft", "koli", 20, 51500, 20, false],
    ["Pişirme Kağıdı Rulo 30 cm x 100 m", "rulo", 1, 18500, 20, false],
  ],
  "yuzey-temizleyiciler": [
    ["Çok Amaçlı Yüzey Temizleyici 5 L", "koli", 4, 68500, 20, false, "Hacim", "5 L"],
    ["Cam Temizleyici 5 L", "koli", 4, 62500, 20, false, "Hacim", "5 L"],
    ["Yağ Çözücü Konsantre 5 L", "koli", 4, 78500, 20, true, "Hacim", "5 L"],
    ["Mutfak Yüzey Temizleyici 750 ml", "koli", 12, 45500, 20, false, "Hacim", "750 ml"],
    ["Paslanmaz Çelik Parlatıcı 750 ml", "koli", 12, 52500, 20, false],
    ["Genel Amaçlı Sprey Temizleyici 750 ml", "koli", 12, 41500, 20, false],
  ],
  "camasir-yikama-urunleri": [
    ["Sıvı Çamaşır Deterjanı 5 L", "koli", 4, 98500, 20, false, "Hacim", "5 L"],
    ["Sıvı Çamaşır Deterjanı 10 L", "koli", 2, 168500, 20, true, "Hacim", "10 L"],
    ["Toz Çamaşır Deterjanı 9 kg", "koli", 1, 145000, 20, false, "Hacim", "9 kg"],
    ["Çamaşır Yumuşatıcı 5 L", "koli", 4, 72500, 20, false, "Hacim", "5 L"],
    ["Leke Çıkarıcı Konsantre 1 L", "koli", 12, 58500, 20, false],
  ],
  "bulasik-yikama-urunleri": [
    ["Sıvı Bulaşık Deterjanı 5 L", "koli", 4, 74500, 20, false, "Hacim", "5 L"],
    ["Bulaşık Makinesi Tozu 10 kg", "koli", 1, 168500, 20, false, "Hacim", "10 kg"],
    ["Bulaşık Makinesi Parlatıcısı 5 L", "koli", 4, 88500, 20, true, "Hacim", "5 L"],
    ["El Bulaşık Deterjanı Limonlu 750 ml", "koli", 12, 42500, 20, false],
  ],
  dezenfektanlar: [
    ["Yüzey Dezenfektanı 5 L", "koli", 4, 89500, 20, false, "Hacim", "5 L"],
    ["El Antiseptiği Jel 5 L", "koli", 4, 76500, 20, true, "Hacim", "5 L"],
    ["El Antiseptiği 500 ml Pompalı", "koli", 12, 48500, 20, false, "Hacim", "500 ml"],
    ["Klor Bazlı Dezenfektan 5 L", "koli", 4, 68500, 20, false],
    ["Kolonya Sprey 400 ml", "koli", 24, 62500, 20, false],
  ],
  "zemin-temizleyiciler": [
    ["Zemin Temizleyici Çam Kokulu 5 L", "koli", 4, 58500, 20, false, "Hacim", "5 L"],
    ["Zemin Temizleyici Konsantre 20 L", "koli", 1, 178500, 20, true, "Hacim", "20 L"],
    ["Zemin Cilası 5 L", "koli", 4, 92500, 20, false],
    ["Beton Zemin Temizleyici 10 L", "koli", 2, 128500, 20, false],
  ],
  "tuvalet-kagidi": [
    ["Tuvalet Kağıdı İçiçe Geçme 96'lı", "koli", 96, 145000, 20, false],
    ["Tuvalet Kağıdı Jumbo Rulo 12'li", "koli", 12, 118500, 20, true],
    ["Tuvalet Kağıdı Mini Jumbo 24'lü", "koli", 24, 108500, 20, false],
    ["Tuvalet Kağıdı 3 Katlı Lüks 32'li", "koli", 32, 138500, 20, false],
  ],
  "kagit-havlu": [
    ["Kağıt Havlu Z Katlama 4000 Yaprak", "koli", 4000, 128500, 20, false],
    ["Kağıt Havlu İçten Çekme 6'lı", "koli", 6, 98500, 20, false],
    ["Kağıt Havlu Rulo Sanayi Tipi 12'li", "koli", 12, 168500, 20, true],
    ["Kağıt Havlu Katlamalı C Fold 3000'li", "koli", 3000, 132500, 20, false],
  ],
  pecete: [
    ["Peçete 24x24 cm Beyaz (500'lü)", "koli", 500, 41500, 20, false],
    ["Peçete 33x33 cm Beyaz (250'li)", "koli", 250, 46500, 20, false],
    ["Dispenser Peçete Beyaz (250'li)", "koli", 250, 38500, 20, true],
    ["Kokteyl Peçete Renkli (200'lü)", "koli", 200, 35500, 20, false],
  ],
  "islak-mendil": [
    ["Islak Mendil Kapaklı 90'lı", "koli", 90, 32500, 20, false],
    ["Yüzey Dezenfektan Mendili 100'lü", "koli", 100, 44500, 20, true],
    ["Bebek Islak Mendili 120'li", "koli", 120, 38500, 20, false],
  ],
  "naylon-eldiven": [
    ["Naylon Eldiven Şeffaf (100'lü)", "paket", 100, 6500, 20, false],
    ["Naylon Eldiven Pürüzlü (100'lü)", "paket", 100, 7200, 20, false],
    ["Naylon Eldiven Koli (100x10 Paket)", "koli", 1000, 58500, 20, true],
  ],
  "lateks-eldiven": [
    ["Lateks Eldiven Pudrasız S Beden", "koli", 1000, 118500, 20, false, "Beden", "S"],
    ["Lateks Eldiven Pudrasız M Beden", "koli", 1000, 118500, 20, false, "Beden", "M"],
    ["Lateks Eldiven Pudrasız L Beden", "koli", 1000, 118500, 20, true, "Beden", "L"],
    ["Lateks Muayene Eldiveni XL Beden", "koli", 1000, 122500, 20, false, "Beden", "XL"],
  ],
  "nitril-eldiven": [
    ["Nitril Eldiven Mavi S Beden", "koli", 1000, 148500, 20, false, "Beden", "S"],
    ["Nitril Eldiven Mavi M Beden", "koli", 1000, 148500, 20, false, "Beden", "M"],
    ["Nitril Eldiven Mavi L Beden", "koli", 1000, 148500, 20, true, "Beden", "L"],
    ["Nitril Eldiven Siyah XL Beden", "koli", 1000, 156500, 20, false, "Beden", "XL"],
  ],
  "bone-maske": [
    ["Cerrahi Maske 3 Katlı Mavi (50'li)", "paket", 50, 8500, 20, false],
    ["Bone Şapka Beyaz (100'lü)", "paket", 100, 9500, 20, false],
    ["FFP2 Maske (20'li)", "paket", 20, 24500, 20, true],
    ["Ayakkabı Galoşu (100'lü)", "paket", 100, 11500, 20, false],
  ],
  "sizdirmaz-plastik-kaplar": [
    ["Sızdırmaz Kap 500 cc (50'li)", "koli", 500, 68500, 20, false, "Hacim", "500 cc"],
    ["Sızdırmaz Kap 750 cc (50'li)", "koli", 500, 78500, 20, false, "Hacim", "750 cc"],
    ["Sızdırmaz Kap 1000 cc (50'li)", "koli", 500, 88500, 20, true, "Hacim", "1000 cc"],
    ["Mikrodalgaya Uygun Kap 500 cc", "koli", 500, 74500, 20, false],
  ],
  "aluminyum-kaplar": [
    ["Alüminyum Kap Küçük Kapaklı (100'lü)", "koli", 100, 58500, 20, false],
    ["Alüminyum Kap Orta Kapaklı (100'lü)", "koli", 100, 68500, 20, false],
    ["Alüminyum Kap Büyük Kapaklı (50'li)", "koli", 50, 52500, 20, true],
  ],
  "kraft-kutular": [
    ["Kraft Hamburger Kutusu (200'lü)", "koli", 200, 61500, 20, false],
    ["Kraft Pizza Kutusu 30x30 cm (100'lü)", "koli", 100, 78500, 20, false],
    ["Kraft Yemek Kutusu Kapaklı (150'li)", "koli", 150, 72500, 20, true],
  ],
  "temizlik-ekipmanlari": [
    ["Endüstriyel Paspas Seti", "adet", 1, 48500, 20, false],
    ["Mikrofiber Temizlik Bezi (10'lu)", "paket", 10, 18500, 20, false],
    ["Cam Sileceği Profesyonel", "adet", 1, 24500, 20, false],
    ["Zemin Fırçası Uzun Saplı", "adet", 1, 32500, 20, true],
    ["Toz Bezi Rulo (500'lü)", "koli", 500, 68500, 20, false],
  ],
  "cop-kovalari": [
    ["Pedallı Çöp Kovası 30 L", "adet", 1, 128500, 20, false],
    ["Pedallı Çöp Kovası 50 L", "adet", 1, 168500, 20, true],
    ["Ayak Pedallı Çift Bölmeli Kova 2x25 L", "adet", 1, 198500, 20, false],
  ],
  "ambalaj-bantlari": [
    ["Koli Bandı Şeffaf 45 mm x 100 m (36'lı)", "koli", 36, 88500, 20, false],
    ["Koli Bandı Kahverengi 45 mm x 100 m (36'lı)", "koli", 36, 88500, 20, false],
    ["Baskılı Koli Bandı Özel (36'lı)", "koli", 36, 108500, 20, true],
    ["Çift Taraflı Bant 48 mm x 25 m (24'lü)", "koli", 24, 62500, 20, false],
  ],
};

// ---------------------------------------------------------------------------
// Yardımcılar
// ---------------------------------------------------------------------------

const TR_MAP: Record<string, string> = {
  ç: "c", Ç: "c", ğ: "g", Ğ: "g", ı: "i", I: "i", İ: "i",
  ö: "o", Ö: "o", ş: "s", Ş: "s", ü: "u", Ü: "u",
};
function slugify(input: string): string {
  const replaced = input.split("").map((c) => TR_MAP[c] ?? c).join("");
  return replaced
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function unitOrderRule(unit: Unit): { minOrderQty: number; orderStep: number } {
  if (unit === "kg") return { minOrderQty: 25, orderStep: 25 };
  if (unit === "adet") return { minOrderQty: 10, orderStep: 10 };
  return { minOrderQty: 1, orderStep: 1 };
}

// Basit deterministik "rastgele" (seed'e her çalıştırmada aynı sonucu vermesi için).
let randSeed = 42;
function rand(): number {
  randSeed = (randSeed * 1103515245 + 12345) & 0x7fffffff;
  return randSeed / 0x7fffffff;
}

export interface SeedOptions {
  whatsappNumber?: string;
  phoneDisplay?: string;
}

export async function runSeed(db: SeedDb, options: SeedOptions = {}) {
  console.log("Mevcut veriler temizleniyor...");
  await db.execute(
    sql`TRUNCATE TABLE
      order_request_items, order_requests, product_attributes, products, brands, categories, site_settings
    RESTART IDENTITY CASCADE`
  );

  // --- Kategoriler -----------------------------------------------------
  console.log("Kategoriler ekleniyor...");
  const categoryIdBySlug = new Map<string, number>();

  for (let i = 0; i < CATEGORY_TREE.length; i++) {
    const top = CATEGORY_TREE[i];
    const [inserted] = await db
      .insert(schema.categories)
      .values({
        name: top.name,
        slug: top.slug,
        icon: top.icon,
        path: "/",
        depth: 0,
        sortOrder: i,
        isActive: true,
      })
      .returning({ id: schema.categories.id });

    await db
      .update(schema.categories)
      .set({ path: `/${inserted.id}/` })
      .where(eq(schema.categories.id, inserted.id));

    categoryIdBySlug.set(top.slug, inserted.id);

    for (let j = 0; j < top.children.length; j++) {
      const child = top.children[j];
      const [insertedChild] = await db
        .insert(schema.categories)
        .values({
          name: child.name,
          slug: child.slug,
          icon: child.icon,
          parentId: inserted.id,
          path: `/${inserted.id}/`,
          depth: 1,
          sortOrder: j,
          isActive: true,
        })
        .returning({ id: schema.categories.id });

      await db
        .update(schema.categories)
        .set({ path: `/${inserted.id}/${insertedChild.id}/` })
        .where(eq(schema.categories.id, insertedChild.id));

      categoryIdBySlug.set(child.slug, insertedChild.id);
    }
  }

  // --- Markalar ----------------------------------------------------------
  console.log("Markalar ekleniyor...");
  const brandIds: number[] = [];
  for (const name of BRANDS) {
    const [inserted] = await db
      .insert(schema.brands)
      .values({ name, slug: slugify(name), isActive: true })
      .returning({ id: schema.brands.id });
    brandIds.push(inserted.id);
  }

  // --- Ürünler -------------------------------------------------------------
  console.log("Ürünler ekleniyor...");
  const usedSlugs = new Set<string>();
  let globalIndex = 0;
  let featuredCount = 0;
  let newCount = 0;
  let bestsellerCount = 0;

  for (const [subSlug, tuples] of Object.entries(PRODUCTS_BY_SUBCATEGORY)) {
    const categoryId = categoryIdBySlug.get(subSlug);
    if (!categoryId) {
      throw new Error(`Kategori bulunamadı: ${subSlug}`);
    }

    const catCode = subSlug.slice(0, 3).toUpperCase();

    for (const tuple of tuples) {
      const [title, unit, unitsPerCase, price, vatRate, discounted, attrKey, attrValue] = tuple;
      globalIndex += 1;

      let slug = slugify(title);
      if (usedSlugs.has(slug)) slug = `${slug}-${globalIndex}`;
      usedSlugs.add(slug);

      const sku = `${catCode}-${String(globalIndex).padStart(4, "0")}`;
      const { minOrderQty, orderStep } = unitOrderRule(unit);

      const stock = Math.floor(rand() * 480);
      const stockStatus = stock === 0 ? "out" : stock < 15 ? "low" : "in_stock";

      // Vitrin rozetleri: her ürüne değil, yaklaşık her 6-7 üründe birine.
      const isFeatured = globalIndex % 7 === 0;
      const isNew = globalIndex % 8 === 3;
      const isBestseller = globalIndex % 9 === 5;
      if (isFeatured) featuredCount += 1;
      if (isNew) newCount += 1;
      if (isBestseller) bestsellerCount += 1;

      const brandId = globalIndex % 12 === 0 ? null : brandIds[globalIndex % brandIds.length];

      const [insertedProduct] = await db
        .insert(schema.products)
        .values({
          sku,
          title,
          slug,
          shortDescription: `${title} — toptan satış, koli/paket bazlı fiyatlandırma.`,
          categoryId,
          brandId,
          price,
          listPrice: discounted ? Math.round(price * 1.18) : null,
          vatRate,
          unit,
          unitsPerCase,
          minOrderQty,
          orderStep,
          stock,
          stockStatus,
          images: [`/placeholders/${subSlug}.svg`],
          thumbnail: `/placeholders/${subSlug}.svg`,
          isFeatured,
          isNew,
          isBestseller,
          isActive: true,
          specJson: {
            "Koli İçi Adet": String(unitsPerCase),
            Birim: unit,
            ...(attrKey ? { [attrKey]: attrValue ?? "" } : {}),
          },
        })
        .returning({ id: schema.products.id });

      if (attrKey && attrValue) {
        await db.insert(schema.productAttributes).values({
          productId: insertedProduct.id,
          key: attrKey,
          value: attrValue,
          isFilterable: true,
        });
      }
    }

    // Kategori ürün sayısını güncelle (basit sayaç; gerçek sistemde trigger/cron olur)
    await db
      .update(schema.categories)
      .set({ productCount: tuples.length })
      .where(eq(schema.categories.id, categoryId));
  }

  // Ana kategori product_count toplamı
  for (const top of CATEGORY_TREE) {
    const total = top.children.reduce(
      (sum, c) => sum + (PRODUCTS_BY_SUBCATEGORY[c.slug]?.length ?? 0),
      0
    );
    const topId = categoryIdBySlug.get(top.slug);
    if (!topId) throw new Error(`Ana kategori bulunamadı: ${top.slug}`);
    await db.update(schema.categories).set({ productCount: total }).where(eq(schema.categories.id, topId));
  }

  // --- Site ayarları -------------------------------------------------------
  console.log("Site ayarları ekleniyor...");
  await db.insert(schema.siteSettings).values({
    id: 1,
    whatsappNumber: options.whatsappNumber ?? "905000000000",
    phoneDisplay: options.phoneDisplay ?? "0850 000 00 00",
    freeShippingThreshold: 150000, // 1.500 TL
    transferDiscountRate: 3,
    announcementText: "1.500 TL üzeri kargo ücretsiz · Havale/EFT'de %3 indirim",
  });

  console.log(
    `Tamamlandı: ${CATEGORY_TREE.length} ana kategori, ${CATEGORY_TREE.reduce((s, c) => s + c.children.length, 0)} alt kategori, ${globalIndex} ürün, ${BRANDS.length} marka.`
  );
  console.log(`Rozetler — Öne çıkan: ${featuredCount}, Yeni: ${newCount}, Çok satan: ${bestsellerCount}`);
}
