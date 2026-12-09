
import connectToDatabase from "@/lib/mongodb";
import Product from "@/models/Product";
import { getProducts } from "@/lib/services/product.service";
import ProductListingClient from "@/components/products/ProductListingClient";

export const revalidate = 60;

type SearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

function getValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] || "" : value || "";
}

function getValidPrice(value: string): string {
  if (!value.trim()) return "";

  const price = Number(value);

  return Number.isFinite(price) && price >= 0 ? String(price) : "";
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connectToDatabase();

  const params = await searchParams;

  const filters = {
    search: getValue(params.search),
    category: getValue(params.category),
    subCategory: getValue(params.subCategory),
    brand: getValue(params.brand),
    minPrice: getValidPrice(getValue(params.minPrice)),
    maxPrice: getValidPrice(getValue(params.maxPrice)),
    sort: getValue(params.sort) || "newest",
  };

  let minPrice = filters.minPrice ? Number(filters.minPrice) : null;
  let maxPrice = filters.maxPrice ? Number(filters.maxPrice) : null;

  if (
    minPrice !== null &&
    maxPrice !== null &&
    minPrice > maxPrice
  ) {
    minPrice = null;
    maxPrice = null;
  }

  const [{ products, pagination }, categoryValues, brandValues] =
    await Promise.all([
      getProducts({
        search: filters.search,
        category: filters.category,
        subCategory: filters.subCategory,
        brand: filters.brand,
        minPrice,
        maxPrice,
        sortBy: filters.sort,
        page: 1,
        limit: 8,
      }),
      Product.distinct("category", { isActive: true }),
      Product.distinct("brand", { isActive: true }),
    ]);

  const initialProducts = products.map((product) => ({
    _id: String(product._id),
    name: product.name,
    price: product.price,
    category: product.category,
    subCategory: product.subCategory || "",
    description: product.description,
    images: product.images || [],
    stock: product.stock,
variants: (product.variants || []).map((variant: {
  name: string;
  options: string[];
}) => ({      name: variant.name,
      options: variant.options || [],
    })),
  }));

  const categories = categoryValues
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));

  const brands = brandValues
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean)
    .sort((a, b) => a.localeCompare(b));

  return (
    <ProductListingClient
      key={JSON.stringify(filters)}
      initialProducts={initialProducts}
      initialPagination={pagination}
      initialCategories={categories}
      initialBrands={brands}
      initialFilters={filters}
    />
  );
}
