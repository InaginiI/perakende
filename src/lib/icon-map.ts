import {
  Circle,
  Coffee,
  CupSoda,
  Droplet,
  Droplets,
  FileStack,
  Hand,
  Layers,
  Lock,
  Package,
  Package2,
  PackageCheck,
  PackageOpen,
  ShieldCheck,
  ShoppingBag,
  SprayCan,
  Trash2,
  Utensils,
  WashingMachine,
  Wrench,
  type LucideIcon,
  HelpCircle,
} from "lucide-react";

/**
 * Kategori ikonları seed'de düz string olarak saklanır (ör. "ShoppingBag").
 * Burada kısıtlı bir haritaya bağlanır — hem bundle'ı şişirmez hem de
 * DB'den gelen keyfi bir string'in doğrudan bileşen olarak kullanılmasını
 * engeller.
 */
export const ICON_MAP: Record<string, LucideIcon> = {
  ShoppingBag,
  Trash2,
  Package,
  Lock,
  PackageCheck,
  CupSoda,
  Coffee,
  Circle,
  Utensils,
  PackageOpen,
  Layers,
  FileStack,
  SprayCan,
  WashingMachine,
  Droplet,
  ShieldCheck,
  Droplets,
  Hand,
  Wrench,
  Package2,
};

export function getCategoryIcon(name: string | null | undefined): LucideIcon {
  if (!name) return HelpCircle;
  return ICON_MAP[name] ?? HelpCircle;
}
