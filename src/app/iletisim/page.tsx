import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getSiteSettings } from "@/db/queries/settings";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { CONTAINER_CLASS } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "İletişim" };

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const whatsappUrl = buildWhatsAppUrl(settings.whatsappNumber, "Merhaba, bilgi almak istiyorum.");

  const cards = [
    { icon: Phone, title: "Telefon", value: settings.phoneDisplay, href: `tel:${settings.phoneDisplay.replace(/\s+/g, "")}` },
    { icon: MessageCircle, title: "WhatsApp", value: "Hızlı yanıt için yazın", href: whatsappUrl },
    { icon: Mail, title: "E-posta", value: "info@example.com", href: "mailto:info@example.com" },
    { icon: MapPin, title: "Adres", value: "Türkiye geneli teslimat", href: undefined },
    { icon: Clock, title: "Çalışma Saatleri", value: "Hafta içi 09:00 – 18:00", href: undefined },
  ];

  return (
    <div className={`${CONTAINER_CLASS} flex flex-col gap-6 py-8`}>
      <div>
        <h1 className="font-heading text-2xl font-bold sm:text-3xl">İletişim</h1>
        <p className="text-muted-foreground mt-2 max-w-xl text-sm">
          Toptan siparişleriniz ve ürün sorularınız için bize WhatsApp veya telefon üzerinden ulaşabilirsiniz.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(({ icon: Icon, title, value, href }) => {
          const content = (
            <>
              <span className="bg-primary-50 text-primary-700 flex size-11 items-center justify-center rounded-full">
                <Icon className="size-5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">{title}</span>
                <span className="text-muted-foreground text-sm">{value}</span>
              </span>
            </>
          );
          return href ? (
            <a
              key={title}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="border-line bg-surface hover:shadow-card-hover flex items-center gap-4 rounded-2xl border p-5 transition-shadow"
            >
              {content}
            </a>
          ) : (
            <div key={title} className="border-line bg-surface flex items-center gap-4 rounded-2xl border p-5">
              {content}
            </div>
          );
        })}
      </div>

      <div className="bg-primary-900 mt-4 flex flex-col items-start gap-3 rounded-3xl p-8 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-heading text-xl font-bold">Hızlı teklif mi lazım?</p>
          <p className="text-primary-200 mt-1 text-sm">İhtiyacınızı WhatsApp&apos;tan yazın, size özel fiyat teklifi hazırlayalım.</p>
        </div>
        <Button variant="secondary" size="lg" render={<a href={whatsappUrl} target="_blank" rel="noopener noreferrer" />}>
          <MessageCircle /> WhatsApp&apos;tan Yaz
        </Button>
      </div>
    </div>
  );
}
