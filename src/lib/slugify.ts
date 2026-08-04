/**
 * Türkçe karakter haritalı slug üretici. Next.js route segment'lerinde ve
 * SEO URL'lerinde kullanılır. "Streç Film 30cm x 300m" -> "strec-film-30cm-x-300m"
 */

const TR_MAP: Record<string, string> = {
  ç: "c",
  Ç: "c",
  ğ: "g",
  Ğ: "g",
  ı: "i",
  I: "i",
  İ: "i",
  ö: "o",
  Ö: "o",
  ş: "s",
  Ş: "s",
  ü: "u",
  Ü: "u",
};

export function slugify(input: string): string {
  const replaced = input
    .split("")
    .map((char) => TR_MAP[char] ?? char)
    .join("");

  return replaced
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // kalan aksanları temizle
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

/**
 * Aynı slug'ın DB'de var olup olmadığını kontrol eden bir fonksiyon alır,
 * çakışma varsa "-2", "-3" ... ekleyerek benzersiz slug üretir. seed/import
 * script'lerinde kullanılır.
 */
export async function uniqueSlug(
  base: string,
  exists: (candidate: string) => Promise<boolean>
): Promise<string> {
  const baseSlug = slugify(base);
  let candidate = baseSlug;
  let suffix = 2;
  while (await exists(candidate)) {
    candidate = `${baseSlug}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}
