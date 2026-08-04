-- pg_trgm: Türkçe/yazım toleranslı arama için trigram benzerlik desteği.
-- ("poset" -> "poşet", "strec" -> "streç" gibi eşleşmeler bu sayede çalışır.)
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- tr_normalize: Türkçe karakterleri ve büyük/küçük harf farkını sadeleştirir.
-- Postgres'in varsayılan lower()/unaccent() fonksiyonları Türkçe İ/ı çiftini
-- doğru çevirmez (İ -> i̇ gibi çok karakterli sonuçlar üretir), bu yüzden
-- karakter bazlı translate() ile elle eşleme yapılır.
-- IMMUTABLE olması şart: generated column (products.search_vector) bu
-- fonksiyona bağımlı, Postgres yalnızca IMMUTABLE fonksiyonlarla generated
-- column tanımlanmasına izin verir.
CREATE OR REPLACE FUNCTION tr_normalize(t text) RETURNS text
  LANGUAGE sql IMMUTABLE STRICT PARALLEL SAFE AS $$
  SELECT lower(translate(t,
    'ıİşŞçÇğĞöÖüÜÂâÎîÛû',
    'iissccggoouuAaIiUu'));
$$;
