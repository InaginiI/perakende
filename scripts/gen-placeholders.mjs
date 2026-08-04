// Tek seferlik yardımcı script: kategori grubu başına soft SVG placeholder üretir.
// Gerçek ürün fotoğrafları Faz 2'de admin panelinden yüklenecek (bkz. plan).
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public", "placeholders");

const PALETTE = {
  sand: "#F0EBE0",
  primary100: "#E4EBD9",
  primary400: "#86A461",
  primary500: "#4F6B3A",
  ink: "#14170F",
};

// Her kategori için basit, soyut bir siluet (path/şekil listesi) + etiket.
const GROUPS = {
  posetler: {
    label: "Poşetler",
    shapes: `
      <path d="M150 150 L250 150 L262 320 Q200 340 138 320 Z" fill="${PALETTE.primary500}" opacity="0.9"/>
      <rect x="170" y="130" width="60" height="26" rx="13" fill="none" stroke="${PALETTE.primary500}" stroke-width="8"/>
    `,
  },
  "bardak-tabak": {
    label: "Bardak & Tabak",
    shapes: `
      <path d="M160 150 L240 150 L228 300 Q200 312 172 300 Z" fill="${PALETTE.primary500}" opacity="0.9"/>
      <ellipse cx="200" cy="150" rx="40" ry="10" fill="${PALETTE.primary400}"/>
    `,
  },
  "strec-film-folyo": {
    label: "Streç Film & Folyo",
    shapes: `
      <rect x="140" y="150" width="120" height="120" rx="60" fill="none" stroke="${PALETTE.primary500}" stroke-width="16"/>
      <rect x="188" y="150" width="24" height="120" fill="${PALETTE.primary400}"/>
    `,
  },
  "temizlik-kimyasallari": {
    label: "Temizlik Kimyasalları",
    shapes: `
      <rect x="165" y="160" width="70" height="120" rx="10" fill="${PALETTE.primary500}" opacity="0.9"/>
      <rect x="185" y="130" width="30" height="34" rx="6" fill="${PALETTE.primary400}"/>
    `,
  },
  "kagit-hijyen-urunleri": {
    label: "Kağıt & Hijyen",
    shapes: `
      <rect x="150" y="140" width="100" height="130" rx="50" fill="${PALETTE.primary500}" opacity="0.9"/>
      <circle cx="200" cy="140" r="50" fill="${PALETTE.primary100}"/>
    `,
  },
  "eldiven-koruyucu-ekipman": {
    label: "Eldiven & Koruyucu",
    shapes: `
      <path d="M165 270 L165 190 Q165 170 180 170 L180 150 Q180 138 190 138 Q200 138 200 150 L200 168 Q205 138 215 140 Q225 142 220 168 L222 168 Q232 148 242 152 Q250 156 244 176 L246 190 Q248 220 235 270 Z" fill="${PALETTE.primary500}" opacity="0.9"/>
    `,
  },
  "sizdirmaz-aluminyum-kaplar": {
    label: "Sızdırmaz & Alüminyum Kaplar",
    shapes: `
      <path d="M150 170 L250 170 L240 280 Q200 296 160 280 Z" fill="${PALETTE.primary500}" opacity="0.9"/>
      <ellipse cx="200" cy="170" rx="50" ry="14" fill="${PALETTE.primary400}"/>
    `,
  },
  "endustriyel-ekipman-sarf": {
    label: "Endüstriyel Ekipman",
    shapes: `
      <rect x="185" y="130" width="30" height="140" rx="8" fill="${PALETTE.primary500}" opacity="0.9"/>
      <rect x="150" y="255" width="100" height="18" rx="9" fill="${PALETTE.primary400}"/>
    `,
  },
};

for (const [slug, group] of Object.entries(GROUPS)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" role="img" aria-label="${group.label}">
  <rect width="400" height="400" rx="24" fill="${PALETTE.sand}"/>
  <circle cx="200" cy="185" r="120" fill="${PALETTE.primary100}"/>
  ${group.shapes}
  <text x="200" y="360" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" fill="${PALETTE.ink}" opacity="0.55">${group.label}</text>
</svg>`;
  writeFileSync(path.join(outDir, `${slug}.svg`), svg, "utf-8");
  console.log(`yazıldı: ${slug}.svg`);
}
