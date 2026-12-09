"use client";

import { useState } from "react";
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
};

type Props = {
  category: string;
  subCategory: string;
  initialProducts: Product[];
};

export default function CategoryProductsClient({
  category,
  subCategory,
  initialProducts,
}: Props) {
  const addToCart = useCartStore((state) => state.addToCart);
  const toggleWishlist = useCartStore((state) => state.toggleWishlist);
  const wishlist = useCartStore((state) => state.wishlist);

  const products = initialProducts;

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10 sm:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <Link
            href="/categories"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            ← All Categories
          </Link>

          <h1 className="mt-4 text-3xl font-bold text-gray-800">
            {subCategory || category}
          </h1>

          <p className="mt-2 text-gray-500">
            Explore products in {subCategory || category}.
          </p>
        </div>

        {products.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <p className="text-lg font-semibold text-gray-800">
              No products found
            </p>

            <p className="mt-2 text-sm text-gray-500">
              There are currently no products in this category.
            </p>

            <Link
              href="/products"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-5 text-sm text-gray-500">
              {products.length} products found
            </p>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <CategoryProductCard
                  key={product._id}
                  product={product}
                  isWishlisted={wishlist.includes(product._id)}
                  onAddToCart={() =>
                    addToCart({
                      productId: product._id,
                      name: product.name,
                      price: product.price,
                      image: product.images?.[0] || "📦",
                      variant: "",
                      quantity: 1,
                    })
                  }
                  onToggleWishlist={() =>
                    toggleWishlist(product._id)
                  }
                />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

function CategoryProductCard({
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
    (image) =>
      typeof image === "string" && image.trim().length > 0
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

      <p className="mt-2 font-bold text-blue-600">
        ₹{product.price}
      </p>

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
