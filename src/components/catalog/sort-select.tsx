"use client";

import { useRouter } from "next/navigation";
import { SORT_OPTIONS } from "@/lib/constants";

export function SortSelect({ basePath, currentQuery, value }: { basePath: string; currentQuery: string; value: string }) {
  const router = useRouter();

  return (
    <select
      value={value}
      onChange={(e) => {
        const params = new URLSearchParams(currentQuery);
        if (e.target.value === "onerilen") params.delete("sirala");
        else params.set("sirala", e.target.value);
        params.delete("sayfa");
        const qs = params.toString();
        router.push(qs ? `${basePath}?${qs}` : basePath);
      }}
      aria-label="Sıralama"
      className="border-line h-9 rounded-lg border bg-transparent px-2 text-sm outline-none"
    >
      {SORT_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
}
