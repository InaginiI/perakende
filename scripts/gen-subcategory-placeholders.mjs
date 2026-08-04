// Alt kategori (ve dolayısıyla ürün) placeholder görselleri — gerçek lucide
// ikon çizimleri kullanılarak üretilir. Gerçek ürün fotoğrafları Faz 2'de
// admin panelinden yüklenecek (bkz. plan); bu görseller o zamana kadar
// "fotoğraf yok" durumunu markaya uygun, kategoriye özgü bir görsel yerine
// koyar.
import { writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(scriptDir, "..", "public", "placeholders");
const iconsDir = path.join(scriptDir, "..", "node_modules", "lucide-react", "dist", "esm", "icons");

const PALETTE = {
  sand: "#F0EBE0",
  primary100: "#E4EBD9",
  primary600: "#435C31",
  ink: "#14170F",
};

// seed-runner.ts'deki CATEGORY_TREE ile birebir aynı slug/isim/ikon eşlemesi.
const SUBCATEGORIES = [
  { slug: "cop-posetleri", label: "Çöp Poşetleri", icon: "Trash2" },
  { slug: "buzdolabi-posetleri", label: "Buzdolabı Poşetleri", icon: "Package" },
  { slug: "kilitli-posetler", label: "Kilitli Poşetler", icon: "Lock" },
  { slug: "sarf-posetleri", label: "Sarf Poşetleri", icon: "ShoppingBag" },
  { slug: "vakum-posetleri", label: "Vakum Poşetleri", icon: "PackageCheck" },

  { slug: "plastik-bardaklar", label: "Plastik Bardaklar", icon: "CupSoda" },
  { slug: "kagit-bardaklar", label: "Kağıt Bardaklar", icon: "Coffee" },
  { slug: "plastik-tabaklar", label: "Plastik Tabaklar", icon: "Circle" },
  { slug: "kagit-tabaklar", label: "Kağıt Tabaklar", icon: "Disc" },
  { slug: "catal-bicak-kasik", label: "Çatal Bıçak Kaşık", icon: "Utensils" },

  { slug: "sanayi-tipi-strec-film", label: "Sanayi Tipi Streç Film", icon: "PackageOpen" },
  { slug: "sofra-strec-film", label: "Sofra Streç Film", icon: "RectangleHorizontal" },
  { slug: "aluminyum-folyo", label: "Alüminyum Folyo", icon: "Layers" },
  { slug: "yagli-kagit", label: "Yağlı Kağıt", icon: "FileStack" },

  { slug: "yuzey-temizleyiciler", label: "Yüzey Temizleyiciler", icon: "SprayCan" },
  { slug: "camasir-yikama-urunleri", label: "Çamaşır Yıkama Ürünleri", icon: "WashingMachine" },
  { slug: "bulasik-yikama-urunleri", label: "Bulaşık Yıkama Ürünleri", icon: "Droplet" },
  { slug: "dezenfektanlar", label: "Dezenfektanlar", icon: "ShieldCheck" },
  { slug: "zemin-temizleyiciler", label: "Zemin Temizleyiciler", icon: "SprayCan" },

  { slug: "tuvalet-kagidi", label: "Tuvalet Kağıdı", icon: "Droplets" },
  { slug: "kagit-havlu", label: "Kağıt Havlu", icon: "Scroll" },
  { slug: "pecete", label: "Peçete", icon: "FileStack" },
  { slug: "islak-mendil", label: "Islak Mendil", icon: "Sparkles" },

  { slug: "naylon-eldiven", label: "Naylon Eldiven", icon: "Hand" },
  { slug: "lateks-eldiven", label: "Lateks Eldiven", icon: "HandMetal" },
  { slug: "nitril-eldiven", label: "Nitril Eldiven", icon: "HandHelping" },
  { slug: "bone-maske", label: "Bone & Maske", icon: "ShieldCheck" },

  { slug: "sizdirmaz-plastik-kaplar", label: "Sızdırmaz Plastik Kaplar", icon: "Package" },
  { slug: "aluminyum-kaplar", label: "Alüminyum Kaplar", icon: "Layers" },
  { slug: "kraft-kutular", label: "Kraft Kutular", icon: "PackageOpen" },

  { slug: "temizlik-ekipmanlari", label: "Temizlik Ekipmanları", icon: "Wrench" },
  { slug: "cop-kovalari", label: "Çöp Kovaları", icon: "Trash2" },
  { slug: "ambalaj-bantlari", label: "Ambalaj Bantları", icon: "Package2" },
];

function toKebab(pascal) {
  return pascal
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/([a-zA-Z])([0-9])/g, "$1-$2")
    .toLowerCase();
}

function renderNode([tag, props]) {
  const attrs = Object.entries(props)
    .filter(([key]) => key !== "key")
    .map(([key, value]) => `${key}="${value}"`)
    .join(" ");
  return `<${tag} ${attrs}/>`;
}

async function main() {
  for (const cat of SUBCATEGORIES) {
    const file = path.join(iconsDir, `${toKebab(cat.icon)}.mjs`);
    const mod = await import(pathToFileURL(file).href);
    const inner = mod.__iconNode.map(renderNode).join("");

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="${cat.label}">
  <rect width="400" height="400" rx="24" fill="${PALETTE.sand}"/>
  <circle cx="200" cy="185" r="118" fill="${PALETTE.primary100}"/>
  <g transform="translate(140,125) scale(5)" fill="none" stroke="${PALETTE.primary600}" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${inner}</g>
  <text x="200" y="360" text-anchor="middle" font-family="Arial, sans-serif" font-size="19" fill="${PALETTE.ink}" opacity="0.55">${cat.label}</text>
</svg>`;

    writeFileSync(path.join(outDir, `${cat.slug}.svg`), svg, "utf-8");
    console.log(`yazıldı: ${cat.slug}.svg (${cat.icon})`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
