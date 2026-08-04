"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface QtyStepperProps {
  value: number;
  minOrderQty: number;
  orderStep: number;
  onChange: (next: number) => void;
  size?: "sm" | "lg";
}

/** order_step katlarına göre artan/azalan adet seçici. Katalog kartı ve ürün detayında ortak. */
export function QtyStepper({ value, minOrderQty, orderStep, onChange, size = "sm" }: QtyStepperProps) {
  const dec = () => {
    const next = value - orderStep;
    if (next >= minOrderQty) onChange(next);
  };
  const inc = () => onChange(value + orderStep);

  return (
    <div className={cn("border-line inline-flex items-center rounded-lg border", size === "lg" && "h-11")}>
      <button
        type="button"
        onClick={dec}
        disabled={value <= minOrderQty}
        aria-label="Azalt"
        className={cn(
          "hover:bg-sand flex items-center justify-center disabled:opacity-30",
          size === "lg" ? "size-11" : "size-8"
        )}
      >
        <Minus className={size === "lg" ? "size-4" : "size-3.5"} />
      </button>
      <span className={cn("text-center text-sm font-medium tabular-nums", size === "lg" ? "w-14" : "w-10")}>
        {value}
      </span>
      <button
        type="button"
        onClick={inc}
        aria-label="Artır"
        className={cn(
          "hover:bg-sand flex items-center justify-center",
          size === "lg" ? "size-11" : "size-8"
        )}
      >
        <Plus className={size === "lg" ? "size-4" : "size-3.5"} />
      </button>
    </div>
  );
}
