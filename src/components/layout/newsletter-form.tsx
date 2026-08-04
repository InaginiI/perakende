"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function NewsletterForm() {
  const [status, setStatus] = useState<"idle" | "done">("idle");

  return status === "done" ? (
    <p className="text-primary-100 text-sm">Teşekkürler! Fırsatlardan haberdar edeceğiz.</p>
  ) : (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setStatus("done");
      }}
      className="flex gap-2"
    >
      <input
        type="email"
        required
        placeholder="E-posta adresiniz"
        aria-label="E-posta adresiniz"
        className="border-primary-700 bg-primary-800 text-primary-50 placeholder:text-primary-300 h-10 min-w-0 flex-1 rounded-lg border px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-white/40"
      />
      <Button type="submit" size="default" className="shrink-0">
        Abone Ol
      </Button>
    </form>
  );
}
