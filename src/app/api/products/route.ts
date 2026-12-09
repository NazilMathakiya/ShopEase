
import { NextResponse } from "next/server";

import { getProducts } from "@/lib/services/product.service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const subCategory = searchParams.get("subCategory") || "";
    const brand = searchParams.get("brand") || "";

    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");

    const minPrice =
      minPriceParam !== null ? Number(minPriceParam) : null;
    const maxPrice =
      maxPriceParam !== null ? Number(maxPriceParam) : null;

    const sortBy = searchParams.get("sort") || "newest";

    const page = Math.max(1, Number(searchParams.get("page")) || 1);
    const limit = Math.min(
      24,
      Math.max(1, Number(searchParams.get("limit")) || 8)
    );

    if (
      (minPrice !== null &&
        (!Number.isFinite(minPrice) || minPrice < 0)) ||
      (maxPrice !== null &&
        (!Number.isFinite(maxPrice) || maxPrice < 0))
    ) {
      return NextResponse.json(
        { message: "Invalid price range" },
        { status: 400 }
      );
    }

    if (
      minPrice !== null &&
      maxPrice !== null &&
      minPrice > maxPrice
    ) {
      return NextResponse.json(
        { message: "Minimum price cannot exceed maximum price" },
        { status: 400 }
      );
    }

    const result = await getProducts({
      search,
      category,
      subCategory,
      brand,
      minPrice,
      maxPrice,
      sortBy,
      page,
      limit,
    });

    const products = result.products.map((product) => ({
      ...product,
variants: (product.variants || []).map((variant: {
  name: string;
  options: string[];
}) => ({        name: variant.name,
        options: variant.options || [],
      })),
    }));

    return NextResponse.json({
      ...result,
      products,
    });
  } catch (error) {
    console.error("Products API error:", error);

    return NextResponse.json(
      { message: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
