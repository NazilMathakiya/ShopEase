
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import useCartStore from "@/store/useCartStore";

type Product = {
  _id: string;
  name: string;
  price: number;
  category: string;
  subCategory?: string;
  description: string;
  images: string[];
  stock: number;
  variants: {
    name: string;
    options: string[];
  }[];
};

type Pagination = {
  currentPage: number;
  totalPages: number;
  totalProducts: number;
  limit: number;
};

type Filters = {
  search: string;
  category: string;
  subCategory: string;
  brand: string;
  minPrice: string;
  maxPrice: string;
  sort: string;
};

type Props = {
  initialProducts: Product[];
  initialPagination: Pagination;
  initialCategories: string[];
  initialBrands: string[];
  initialFilters: Filters;
};

const fieldClass =
  "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder:text-gray-500 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100";

const labelClass = "mb-2 block text-sm font-semibold text-gray-800";

export default function ProductListingClient({
  initialProducts,
  initialPagination,
  initialCategories,
  initialBrands,
  initialFilters,
}: Props) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories] = useState<string[]>(initialCategories);
  const [brands] = useState<string[]>(initialBrands);
  const [subCategories, setSubCategories] = useState<string[]>([]);
  const [filtersLoading, setFiltersLoading] = useState(false);

  const [search, setSearch] = useState(initialFilters.search);
  const [category, setCategory] = useState(initialFilters.category);
  const [subCategory, setSubCategory] = useState(initialFilters.subCategory);
  const [brand, setBrand] = useState(initialFilters.brand);
  const [minPrice, setMinPrice] = useState(initialFilters.minPrice);
  const [maxPrice, setMaxPrice] = useState(initialFilters.maxPrice);
  const [sort, setSort] = useState(initialFilters.sort);

  const [appliedSearch, setAppliedSearch] = useState(initialFilters.search);
  const [appliedCategory, setAppliedCategory] = useState(initialFilters.category);
  const [appliedSubCategory, setAppliedSubCategory] = useState(
    initialFilters.subCategory
  );
  const [appliedBrand, setAppliedBrand] = useState(initialFilters.brand);
  const [appliedMinPrice, setAppliedMinPrice] = useState(initialFilters.minPrice);
  const [appliedMaxPrice, setAppliedMaxPrice] = useState(initialFilters.maxPrice);
  const [appliedSort, setAppliedSort] = useState(initialFilters.sort);

  const [page, setPage] = useState(1);
  const [pagination, setPagination] =
    useState<Pagination>(initialPagination);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const firstRender = useRef(true);

  const addToCart = useCartStore((state) => state.addToCart);
  const toggleWishlist = useCartStore((state) => state.toggleWishlist);
  const wishlist = useCartStore((state) => state.wishlist);

  useEffect(() => {
    async function fetchSubCategories() {
      if (!category) {
        setSubCategories([]);
        return;
      }

      setFiltersLoading(true);

      try {
        const params = new URLSearchParams({ category });
        const response = await fetch(
          `/api/products/filters?${params.toString()}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch subcategories");
        }

        const data = await response.json();
        setSubCategories(data.subCategories || []);
      } catch {
        setSubCategories([]);
        setError("Unable to load subcategories. Please try again.");
      } finally {
        setFiltersLoading(false);
      }
    }

    fetchSubCategories();
  }, [category]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    async function fetchProducts() {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: page.toString(),
          limit: "8",
          sort: appliedSort,
        });

        if (appliedSearch) params.set("search", appliedSearch);
        if (appliedCategory) params.set("category", appliedCategory);
        if (appliedSubCategory) params.set("subCategory", appliedSubCategory);
        if (appliedBrand) params.set("brand", appliedBrand);
        if (appliedMinPrice) params.set("minPrice", appliedMinPrice);
        if (appliedMaxPrice) params.set("maxPrice", appliedMaxPrice);

        const response = await fetch(`/api/products?${params.toString()}`);

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        setProducts(data.products || []);
        setPagination(data.pagination);
      } catch {
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [
    page,
    appliedSearch,
    appliedCategory,
    appliedSubCategory,
    appliedBrand,
    appliedMinPrice,
    appliedMaxPrice,
    appliedSort,
  ]);

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const min = minPrice.trim() === "" ? null : Number(minPrice);
    const max = maxPrice.trim() === "" ? null : Number(maxPrice);

    if (
      (min !== null && (!Number.isFinite(min) || min < 0)) ||
      (max !== null && (!Number.isFinite(max) || max < 0))
    ) {
      setError("Please enter valid non-negative prices.");
      return;
    }

    if (min !== null && max !== null && min > max) {
      setError("Minimum price cannot exceed maximum price.");
      return;
    }

    setError("");
    setPage(1);
    setAppliedSearch(search.trim());
    setAppliedCategory(category);
    setAppliedSubCategory(subCategory);
    setAppliedBrand(brand);
    setAppliedMinPrice(minPrice.trim());
    setAppliedMaxPrice(maxPrice.trim());
    setAppliedSort(sort);
  }

  function clearAllFilters() {
    setSearch("");
    setCategory("");
    setSubCategory("");
    setBrand("");
    setMinPrice("");
    setMaxPrice("");
    setSort("newest");

    setAppliedSearch("");
    setAppliedCategory("");
    setAppliedSubCategory("");
    setAppliedBrand("");
    setAppliedMinPrice("");
    setAppliedMaxPrice("");
    setAppliedSort("newest");

    setSubCategories([]);
    setError("");
    setPage(1);
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-widest text-blue-600">
          Discover your favorites
        </p>
        <h1 className="mt-2 text-3xl font-extrabold text-gray-900">
          All Products
        </h1>
        <p className="mt-2 text-gray-600">
          Browse our collection and find exactly what you need.
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Find Products
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Search and refine your product selection.
            </p>
          </div>

          <button
            type="button"
            onClick={clearAllFilters}
            className="text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            Clear all filters
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className={labelClass} htmlFor="product-search">
              Search Products
            </label>
            <input
              id="product-search"
              type="text"
              placeholder="Enter product name..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className={fieldClass}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="product-category">
              Category
            </label>
            <select
              id="product-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setSubCategory("");
              }}
              className={fieldClass}
            >
              <option value="">All Categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass} htmlFor="product-subcategory">
              Subcategory
            </label>
            <select
              id="product-subcategory"
              value={subCategory}
              onChange={(event) => setSubCategory(event.target.value)}
              disabled={!category || subCategories.length === 0 || filtersLoading}
              className={`${fieldClass} disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500`}
            >
              <option value="">
                {filtersLoading ? "Loading subcategories..." : "All Subcategories"}
              </option>
              {subCategories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass} htmlFor="product-brand">
              Brand
            </label>
            <select
              id="product-brand"
              value={brand}
              onChange={(event) => setBrand(event.target.value)}
              className={fieldClass}
            >
              <option value="">All Brands</option>
              {brands.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelClass} htmlFor="product-sort">
              Sort By
            </label>
            <select
              id="product-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className={fieldClass}
            >
              <option value="newest">Newest First</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass} htmlFor="minimum-price">
                Minimum Price (₹)
              </label>
              <input
                id="minimum-price"
                type="number"
                min="0"
                placeholder="Min"
                value={minPrice}
                onChange={(event) => setMinPrice(event.target.value)}
                className={fieldClass}
              />
            </div>

            <div>
              <label className={labelClass} htmlFor="maximum-price">
                Maximum Price (₹)
              </label>
              <input
                id="maximum-price"
                type="number"
                min="0"
                placeholder="Max"
                value={maxPrice}
                onChange={(event) => setMaxPrice(event.target.value)}
                className={fieldClass}
              />
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 px-7 py-3 font-bold text-white transition hover:bg-blue-700 sm:w-auto"
          >
            Apply Filters
          </button>
        </div>
      </form>

      {loading ? (
        <p className="py-10 text-center text-gray-600">
          Loading products...
        </p>
      ) : error ? (
        <p className="rounded-lg bg-red-50 p-4 text-center text-red-700">
          {error}
        </p>
      ) : products.length === 0 ? (
        <p className="rounded-xl border border-gray-200 bg-white p-10 text-center text-gray-600">
          No products found.
        </p>
      ) : (
        <>
          <p className="mb-5 text-sm text-gray-600">
            Showing {products.length} of {pagination.totalProducts} products
          </p>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                isWishlisted={wishlist.includes(product._id)}
                onAddToCart={() => {
                  if (product.variants?.length > 0) {
                    window.location.href = `/products/${product._id}`;
                    return;
                  }

                  addToCart({
                    productId: product._id,
                    name: product.name,
                    price: product.price,
                    image: product.images?.[0] || "📦",
                    variant: "",
                    quantity: 1,
                    stock: product.stock,
                  });
                }}
                onToggleWishlist={() => toggleWishlist(product._id)}
              />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={() => setPage((current) => current - 1)}
                disabled={page <= 1}
                className="rounded-lg border border-black bg-black px-5 py-2.5 font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="font-medium text-gray-800">
                Page {pagination.currentPage} of {pagination.totalPages}
              </span>

              <button
                onClick={() => setPage((current) => current + 1)}
                disabled={page >= pagination.totalPages}
                className="rounded-lg border border-black bg-black px-5 py-2.5 font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}

function ProductCard({
  product,
  isWishlisted,
  onAddToCart,
  onToggleWishlist,
}: {
  product: Product;
  isWishlisted: boolean;
  onAddToCart: () => void;
  onToggleWishlist: () => void;
}) {
  const images = (product.images || []).filter(
    (image) => typeof image === "string" && image.trim().length > 0
  );

  const [selectedImage, setSelectedImage] = useState(0);
  const [imageError, setImageError] = useState(false);

  const image = images[selectedImage];

  function previousImage() {
    setSelectedImage((current) =>
      current === 0 ? images.length - 1 : current - 1
    );
    setImageError(false);
  }

  function nextImage() {
    setSelectedImage((current) =>
      current === images.length - 1 ? 0 : current + 1
    );
    setImageError(false);
  }

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="group relative">
        <Link href={`/products/${product._id}`}>
          <div className="flex h-48 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
            {image && !imageError ? (
              <img
                key={image}
                src={image}
                alt={product.name}
                onError={() => setImageError(true)}
                className="h-full w-full object-cover object-center transition duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-400">
                <span className="text-5xl">📦</span>
                <span className="text-xs">Image unavailable</span>
              </div>
            )}
          </div>
        </Link>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={previousImage}
              aria-label="Previous product image"
              className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl shadow hover:bg-white"
            >
              ‹
            </button>

            <button
              type="button"
              onClick={nextImage}
              aria-label="Next product image"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl shadow hover:bg-white"
            >
              ›
            </button>

            <span className="absolute bottom-2 right-2 rounded-full bg-black/60 px-2 py-1 text-xs text-white">
              {selectedImage + 1}/{images.length}
            </span>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((item, index) => (
            <button
              key={`${item}-${index}`}
              type="button"
              onClick={() => {
                setSelectedImage(index);
                setImageError(false);
              }}
              aria-label={`View product image ${index + 1}`}
              className={`h-10 w-10 shrink-0 overflow-hidden rounded-md border-2 ${
                selectedImage === index
                  ? "border-blue-600"
                  : "border-gray-200"
              }`}
            >
              <img
                src={item}
                alt=""
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}

      <Link href={`/products/${product._id}`}>
        <h2 className="mt-4 font-semibold text-gray-800 hover:text-blue-600">
          {product.name}
        </h2>
      </Link>

      <p className="mt-1 text-sm text-gray-500">
        {product.category}
        {product.subCategory && ` / ${product.subCategory}`}
      </p>

      <p className="mt-2 font-bold text-blue-600">₹{product.price}</p>

      <div className="mt-4 flex gap-2">
        <button
          onClick={onAddToCart}
          disabled={product.stock <= 0}
          className="flex-1 rounded-lg bg-blue-600 py-2 text-sm text-white hover:bg-blue-700 disabled:bg-gray-400"
        >
          {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
        </button>

        <button
          onClick={onToggleWishlist}
          aria-label="Toggle wishlist"
          className="rounded-lg border px-3 py-2"
        >
          {isWishlisted ? "❤️" : "🤍"}
        </button>
      </div>
    </div>
  );
}
