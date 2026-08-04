import { CatalogPageSkeleton } from "@/components/catalog/product-grid-skeleton";
import { CONTAINER_CLASS } from "@/lib/constants";

export default function Loading() {
  return (
    <div className={`${CONTAINER_CLASS} py-8`}>
      <CatalogPageSkeleton />
    </div>
  );
}
