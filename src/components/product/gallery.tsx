"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";

export function Gallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const current = images[active];

  return (
    <div className="flex flex-col gap-3">
      <div className="bg-sand relative aspect-square overflow-hidden rounded-2xl">
        {current ? (
          <Image src={current} alt={title} fill sizes="(min-width: 1024px) 480px, 90vw" className="object-cover" priority />
        ) : (
          <div className="text-muted-foreground flex h-full items-center justify-center">
            <ImageOff className="size-10 opacity-40" />
          </div>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-2">
          {images.map((img, i) => (
            <button
              key={img + i}
              type="button"
              onClick={() => setActive(i)}
              className={
                i === active
                  ? "border-primary bg-sand relative size-16 overflow-hidden rounded-xl border-2"
                  : "border-line bg-sand relative size-16 overflow-hidden rounded-xl border"
              }
            >
              <Image src={img} alt="" fill sizes="64px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
