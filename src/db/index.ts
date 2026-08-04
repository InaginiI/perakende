import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL tanımlı değil. .env.example dosyasını .env.local olarak kopyalayıp Neon bağlantı adresini girin."
  );
}

const sql = neon(process.env.DATABASE_URL);

// Neon'un HTTP sürücüsü: serverless ortamda soğuk başlangıç yok, her sorgu
// bağımsız bir HTTP isteği. Uzun süren transaction gerekiyorsa (ör. toplu
// import) drizzle-orm/neon-serverless (WebSocket) sürücüsüne geçilebilir.
export const db = drizzle(sql, { schema });
