"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Phone } from "lucide-react";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import type { CategoryNode } from "@/db/queries/categories";
import { getCategoryIcon } from "@/lib/icon-map";

export function MobileNav({
  categories,
  phoneDisplay,
}: {
  categories: CategoryNode[];
  phoneDisplay: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label="Menü"
        className="hover:bg-sand flex size-9 items-center justify-center rounded-lg"
      >
        <Menu className="size-5" />
      </SheetTrigger>
      <SheetContent side="left" className="flex w-full flex-col sm:max-w-sm">
        <SheetHeader className="border-line border-b">
          <SheetTitle>Kategoriler</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4">
          <Accordion className="w-full">
            {categories.map((cat) => {
              const Icon = getCategoryIcon(cat.icon);
              return (
                <AccordionItem key={cat.slug} value={cat.slug}>
                  <AccordionTrigger className="items-center">
                    <span className="flex items-center gap-2">
                      <Icon className="text-primary-600 size-4" />
                      {cat.name}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="flex flex-col gap-1 pl-6">
                      <SheetClose>
                        <Link
                          href={`/kategori/${cat.slug}`}
                          onClick={() => setOpen(false)}
                          className="text-primary-700 py-1.5 text-sm font-medium"
                        >
                          Tüm {cat.name}
                        </Link>
                      </SheetClose>
                      {cat.children.map((child) => (
                        <SheetClose key={child.slug}>
                          <Link
                            href={`/kategori/${cat.slug}/${child.slug}`}
                            onClick={() => setOpen(false)}
                            className="text-muted-foreground hover:text-ink py-1.5 text-sm"
                          >
                            {child.name}
                          </Link>
                        </SheetClose>
                      ))}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        </div>

        <div className="border-line flex flex-col gap-2 border-t p-4">
          <SheetClose>
            <Link href="/markalar" onClick={() => setOpen(false)} className="py-1.5 text-sm font-medium">
              Markalar
            </Link>
          </SheetClose>
          <SheetClose>
            <Link href="/iletisim" onClick={() => setOpen(false)} className="py-1.5 text-sm font-medium">
              İletişim
            </Link>
          </SheetClose>
          <a href={`tel:${phoneDisplay.replace(/\s+/g, "")}`} className="text-primary-700 flex items-center gap-2 py-1.5 text-sm font-medium">
            <Phone className="size-4" />
            {phoneDisplay}
          </a>
        </div>
      </SheetContent>
    </Sheet>
  );
}
