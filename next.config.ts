import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Demo placeholder görselleri sunucu tarafında bizim ürettiğimiz güvenli
    // SVG'ler (kullanıcı yüklemesi değil) — next/image optimizer'ın SVG'yi
    // reddetmemesi için gerekli. Faz 2'de gerçek ürün fotoğrafları (JPG/PNG)
    // yüklenince normal optimizasyon zaten devrede kalır.
    dangerouslyAllowSVG: true,
    contentDispositionType: "inline",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
