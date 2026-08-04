import { STOCK_STATUS_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const DOT_COLOR: Record<string, string> = {
  in_stock: "bg-success",
  low: "bg-warning",
  out: "bg-muted-foreground",
  on_order: "bg-primary-400",
};

export function StockBadge({ status, className }: { status: string; className?: string }) {
  return (
    <span className={cn("text-muted-foreground inline-flex items-center gap-1.5 text-xs font-medium", className)}>
      <span className={cn("size-1.5 rounded-full", DOT_COLOR[status] ?? "bg-muted-foreground")} />
      {STOCK_STATUS_LABELS[status] ?? status}
    </span>
  );
}
