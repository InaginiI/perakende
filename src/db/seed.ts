/**
 * Üretim seed girişi (Neon, HTTP sürücüsü). Asıl veri/mantık src/db/seed-runner.ts
 * içinde — bu dosya sadece driver'ı kurup çağırır.
 *
 * Çalıştırma: `npm run db:seed` (DATABASE_URL .env.local'de tanımlı olmalı).
 * Tekrar tekrar çalıştırılabilir — başta tüm tabloları temizler (TRUNCATE).
 */
import { config } from "dotenv";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";
import { runSeed } from "./seed-runner";

config({ path: ".env.local" });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL tanımlı değil. .env.example dosyasını .env.local yapıp doldurun.");
}

const sqlClient = neon(process.env.DATABASE_URL);
const db = drizzle(sqlClient, { schema });

runSeed(db, {
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER,
  phoneDisplay: process.env.NEXT_PUBLIC_PHONE_DISPLAY,
})
  .then(() => {
    console.log("Seed başarıyla tamamlandı.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("Seed başarısız:", err);
    process.exit(1);
  });
