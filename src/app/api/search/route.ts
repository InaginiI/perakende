import { NextResponse, type NextRequest } from "next/server";
import { countSearchResults, searchCategorySuggestions, searchProductSuggestions } from "@/db/queries/search";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  if (q.length < 2) {
    return NextResponse.json({ categories: [], products: [], totalCount: 0 });
  }

  const [categories, products, totalCount] = await Promise.all([
    searchCategorySuggestions(q, 4),
    searchProductSuggestions(q, 6),
    countSearchResults(q),
  ]);

  return NextResponse.json({ categories, products, totalCount });
}
