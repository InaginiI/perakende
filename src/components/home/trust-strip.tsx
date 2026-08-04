import { Headset, Package, ShieldCheck, Truck } from "lucide-react";

const ITEMS = [
  { icon: Truck, title: "Hızlı Teslimat", subtitle: "Türkiye geneli sevkiyat" },
  { icon: Package, title: "Koli Bazlı Sipariş", subtitle: "Toptan fiyat garantisi" },
  { icon: ShieldCheck, title: "Güvenli Alışveriş", subtitle: "Net stok ve fiyat bilgisi" },
  { icon: Headset, title: "WhatsApp Destek", subtitle: "Hızlı dönüş, kolay iletişim" },
];

export function TrustStrip() {
  return (
    <div className="border-line bg-surface grid grid-cols-2 gap-6 rounded-2xl border p-6 sm:grid-cols-4">
      {ITEMS.map(({ icon: Icon, title, subtitle }) => (
        <div key={title} className="flex items-center gap-3">
          <div className="bg-primary-50 text-primary-700 flex size-10 shrink-0 items-center justify-center rounded-full">
            <Icon className="size-5" />
          </div>
          <div>
            <p className="text-sm font-semibold">{title}</p>
            <p className="text-muted-foreground text-xs">{subtitle}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
