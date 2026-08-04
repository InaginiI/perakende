import Link from "next/link";
import { Phone } from "lucide-react";
import { getCategoryTree } from "@/db/queries/categories";
import { getSiteSettings } from "@/db/queries/settings";
import { SITE_NAME } from "@/lib/constants";
import { AnnouncementBar } from "./announcement-bar";
import { SearchBar } from "./search-bar";
import { MegaMenu } from "./mega-menu";
import { MobileNav } from "./mobile-nav";
import { CartButton } from "./cart-drawer";

export async function Header() {
  const [categories, settings] = await Promise.all([getCategoryTree(), getSiteSettings()]);

  return (
    <header className="bg-surface border-line sticky top-0 z-30 border-b">
      <AnnouncementBar />

      <div className="mx-auto flex w-full max-w-[1400px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="lg:hidden">
          <MobileNav categories={categories} phoneDisplay={settings.phoneDisplay} />
        </div>

        <Link href="/" className="font-heading text-primary-800 shrink-0 text-xl font-bold tracking-tight">
          {SITE_NAME}
        </Link>

        <SearchBar className="mx-2 hidden max-w-xl md:block" />

        <div className="ml-auto flex items-center gap-1">
          <a
            href={`tel:${settings.phoneDisplay.replace(/\s+/g, "")}`}
            className="hover:bg-sand hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium lg:flex"
          >
            <Phone className="size-4" />
            {settings.phoneDisplay}
          </a>
          <CartButton />
        </div>
      </div>

      <div className="px-4 pb-3 md:hidden">
        <SearchBar />
      </div>

      <div className="border-line hidden border-t lg:block">
        <div className="mx-auto w-full max-w-[1400px] px-4 py-1 sm:px-6 lg:px-8">
          <MegaMenu categories={categories} />
        </div>
      </div>
    </header>
  );
}
