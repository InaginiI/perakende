import Link from "next/link";
import { MapPin, Phone, ShieldCheck, Star, Truck } from "lucide-react";
import { getCategoryTree } from "@/db/queries/categories";
import { getSiteSettings } from "@/db/queries/settings";
import { SITE_NAME, SITE_DESCRIPTION } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { NewsletterForm } from "./newsletter-form";

const TESTIMONIALS = [
  {
    name: "Serkan Yıldız",
    role: "Kafe İşletmecisi",
    quote: "Koli bazlı fiyatlar ve hızlı teslimat sayesinde tedarik sürecimiz çok kolaylaştı.",
  },
  {
    name: "Elif Aksoy",
    role: "Market Sahibi",
    quote: "Geniş ürün yelpazesi ve net stok bilgisi ile sipariş vermek çok pratik.",
  },
  {
    name: "Murat Demirci",
    role: "Catering Firması",
    quote: "WhatsApp üzerinden anında dönüş alıyoruz, toptan alışverişte fark yaratıyor.",
  },
];

export async function Footer() {
  const [categories, settings] = await Promise.all([getCategoryTree(), getSiteSettings()]);
  const quickLinks = categories.slice(0, 6);
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, "Merhaba, ürünleriniz hakkında bilgi almak istiyorum.");

  return (
    <footer className="mt-16">
      {/* Güven şeridi + yorumlar — açık zemin, dairesel kategoriler ile aynı ton */}
      <div className="bg-sand">
        <div className="mx-auto grid w-full max-w-[1400px] gap-4 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="bg-surface shadow-card rounded-2xl p-5">
              <div className="text-warning mb-2 flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-3.5 fill-current" />
                ))}
              </div>
              <p className="text-ink text-sm leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
              <p className="text-muted-foreground mt-3 text-xs font-medium">
                {t.name} · {t.role}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Ana footer — koyu zemin */}
      <div className="bg-primary-900 text-primary-100">
        <div className="mx-auto grid w-full max-w-[1400px] gap-10 px-4 py-14 sm:px-6 md:grid-cols-4 lg:px-8">
          <div>
            <p className="font-heading text-lg font-bold text-white">{SITE_NAME}</p>
            <p className="text-primary-200 mt-3 text-sm leading-relaxed">{SITE_DESCRIPTION}</p>
            <div className="mt-4 flex flex-col gap-2 text-sm">
              <a href={`tel:${settings.phoneDisplay.replace(/\s+/g, "")}`} className="flex items-center gap-2 hover:text-white">
                <Phone className="size-4" /> {settings.phoneDisplay}
              </a>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white">
                <ShieldCheck className="size-4" /> WhatsApp&apos;tan yazın
              </a>
              <p className="flex items-center gap-2">
                <MapPin className="size-4" /> Türkiye geneli teslimat
              </p>
            </div>
          </div>

          <div>
            <p className="mb-3 text-sm font-semibold text-white">Kategoriler</p>
            <ul className="space-y-2 text-sm">
              {quickLinks.map((c) => (
                <li key={c.slug}>
                  <Link href={`/kategori/${c.slug}`} className="hover:text-white">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="mb-3 text-sm font-semibold text-white">Kurumsal</p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/hakkimizda" className="hover:text-white">Hakkımızda</Link>
              </li>
              <li>
                <Link href="/markalar" className="hover:text-white">Markalar</Link>
              </li>
              <li>
                <Link href="/iletisim" className="hover:text-white">İletişim</Link>
              </li>
            </ul>
            <div className="border-primary-700 mt-4 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs">
              <Truck className="size-4 shrink-0" />
              {settings.freeShippingThreshold > 0 && (
                <span>Kargo bedava eşiği ve diğer kampanyalar için duyuru çubuğuna bakın.</span>
              )}
            </div>
          </div>

          <div>
            <p className="mb-3 text-sm font-semibold text-white">Fırsatlardan haberdar olun</p>
            <NewsletterForm />
          </div>
        </div>

        <div className="border-primary-800 border-t">
          <div className="text-primary-300 mx-auto flex w-full max-w-[1400px] flex-col gap-2 px-4 py-4 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>© {new Date().getFullYear()} {SITE_NAME}. Tüm hakları saklıdır.</p>
            <p>Fiyatlara KDV dahil değildir.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
