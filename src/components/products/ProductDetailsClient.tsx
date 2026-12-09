
"use client";

import { useState } from "react";
import Link from "next/link";
import useCartStore from "@/store/useCartStore";
import { useSession } from "next-auth/react";

type Product = {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  brand: string;
  stock: number;
  images: string[];
  rating: number;
  numReviews: number;
  variants: {
    name: string;
    options: string[];
  }[];
};

type Review = {
  _id: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
  user: {
    _id: string;
    name: string;
    image?: string;
  } | null;
};

type Props = {
  initialProduct: Product;
  initialReviews: Review[];
};

export default function ProductDetailsClient({
  initialProduct,
  initialReviews,
}: Props) {
  const { data: session } = useSession();
  const currentUserId = session?.user?.id || "";

  const [product, setProduct] = useState(initialProduct);
  const [reviews, setReviews] = useState(initialReviews);

  const [selectedVariant, setSelectedVariant] = useState("");
  const [variantError, setVariantError] = useState("");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const [editingReviewId, setEditingReviewId] = useState("");
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewLoading, setReviewLoading] = useState(false);

  const addToCart = useCartStore((state) => state.addToCart);
  const wishlist = useCartStore((state) => state.wishlist);
  const toggleWishlist = useCartStore((state) => state.toggleWishlist);

  const isWishlisted = wishlist.includes(product._id);

  const productImages = (product.images || []).filter(
    (image) =>
      typeof image === "string" && image.trim().length > 0
  );

  const currentImage = productImages[selectedImageIndex];

  async function refreshReviews() {
    const [reviewResponse, productResponse] = await Promise.all([
      fetch(`/api/products/${product._id}/reviews`, {
        cache: "no-store",
      }),
      fetch(`/api/products/${product._id}`, {
        cache: "no-store",
      }),
    ]);

    if (!reviewResponse.ok || !productResponse.ok) {
      throw new Error("Failed to refresh product reviews");
    }

    const reviewData = await reviewResponse.json();
    const productData = await productResponse.json();

    setReviews(reviewData.reviews || []);
    setProduct(productData.product);
  }

  async function handleUpdateReview(reviewId: string) {
    if (editComment.trim().length < 3) {
      setReviewMessage(
        "Review must contain at least 3 characters."
      );
      return;
    }

    try {
      setReviewLoading(true);
      setReviewMessage("");

      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rating: editRating,
          comment: editComment,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update review"
        );
      }

      await refreshReviews();

      setEditingReviewId("");
      setReviewMessage("Review updated successfully.");
    } catch (err) {
      setReviewMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setReviewLoading(false);
    }
  }

  async function handleDeleteReview(reviewId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) return;

    try {
      setReviewLoading(true);
      setReviewMessage("");

      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete review"
        );
      }

      await refreshReviews();

      setReviewMessage("Review deleted successfully.");
    } catch (err) {
      setReviewMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setReviewLoading(false);
    }
  }

  function showPreviousImage() {
    setSelectedImageIndex((current) =>
      current === 0
        ? productImages.length - 1
        : current - 1
    );
    setImageError(false);
  }

  function showNextImage() {
    setSelectedImageIndex((current) =>
      current === productImages.length - 1
        ? 0
        : current + 1
    );
    setImageError(false);
  }

  function decreaseQuantity() {
    setQuantity((current) => Math.max(1, current - 1));
  }

  function increaseQuantity() {
    setQuantity((current) =>
      Math.min(product.stock, current + 1)
    );
  }

  function handleVariantChange(
    variantName: string,
    selectedValue: string
  ) {
    const current = selectedVariant
      .split(" | ")
      .filter(
        (item) => !item.startsWith(`${variantName}:`)
      );

    if (selectedValue) {
      current.push(`${variantName}: ${selectedValue}`);
    }

    setSelectedVariant(current.join(" | "));
    setVariantError("");
  }

  function handleAddToCart() {
    const selectedItems = selectedVariant
      ? selectedVariant.split(" | ")
      : [];

    const missingVariants = product.variants.filter(
      (variant) =>
        !selectedItems.some((item) =>
          item.startsWith(`${variant.name}:`)
        )
    );

    if (missingVariants.length > 0) {
      setVariantError(
        `Please select ${missingVariants
          .map((variant) => variant.name)
          .join(" and ")} before adding to cart.`
      );
      return;
    }

    setVariantError("");

    addToCart({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: productImages[0] || "📦",
      variant: selectedVariant,
      quantity,
      stock: product.stock,
    });
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8 sm:py-12">
      <Link
        href="/products"
        className="text-blue-600 hover:underline"
      >
        ← Back to Products
      </Link>

      <div className="mx-auto mt-8 grid max-w-5xl grid-cols-1 gap-10 rounded-xl bg-white p-5 shadow-sm sm:p-8 md:grid-cols-2">
        {/* Product image gallery */}
        <div>
          <div className="relative flex h-80 items-center justify-center overflow-hidden rounded-xl bg-gray-100 sm:h-[420px]">
            {currentImage && !imageError ? (
              <img
                key={currentImage}
                src={currentImage}
                alt={product.name}
                className="h-full w-full object-cover object-center"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-400">
                <span className="text-6xl">📦</span>
                <span className="text-sm">
                  Image unavailable
                </span>
              </div>
            )}

            {productImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={showPreviousImage}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl shadow hover:bg-white"
                >
                  ‹
                </button>

                <button
                  type="button"
                  onClick={showNextImage}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-2xl shadow hover:bg-white"
                >
                  ›
                </button>

                <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white">
                  {selectedImageIndex + 1} / {productImages.length}
                </span>
              </>
            )}
          </div>

          {productImages.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
              {productImages.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => {
                    setSelectedImageIndex(index);
                    setImageError(false);
                  }}
                  aria-label={`View image ${index + 1}`}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-gray-50 ${
                    selectedImageIndex === index
                      ? "border-blue-600"
                      : "border-gray-200"
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.name} thumbnail ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product information */}
        <div>
          <p className="text-sm text-gray-500">
            {product.category}
          </p>

          <h1 className="mt-2 text-3xl font-bold text-gray-800">
            {product.name}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Brand: {product.brand}
          </p>

          <div className="mt-3 flex items-center gap-2">
            <span className="text-yellow-500">
              {"★".repeat(
                Math.round(product.rating || 0)
              )}
              {"☆".repeat(
                5 - Math.round(product.rating || 0)
              )}
            </span>

            <span className="text-sm text-gray-600">
              {(product.rating || 0).toFixed(1)} (
              {product.numReviews || 0} reviews)
            </span>
          </div>

          <p className="mt-4 text-2xl font-bold text-blue-600">
₹{product.price.toFixed(2)}          </p>

          <p className="mt-5 leading-7 text-gray-600">
            {product.description}
          </p>

          <p
            className={`mt-5 text-sm ${
              product.stock > 0
                ? "text-green-600"
                : "text-red-600"
            }`}
          >
            {product.stock > 0
              ? `Available Stock: ${product.stock}`
              : "Out of Stock"}
          </p>

          {product.variants.map((variant) => (
            <div key={variant.name} className="mt-5">
              <label className="mb-2 block font-medium text-gray-700">
                Select {variant.name}
              </label>

              <select
                value={
                  selectedVariant
                    .split(" | ")
                    .find((item) =>
                      item.startsWith(`${variant.name}:`)
                    )
                    ?.split(": ")[1] || ""
                }
                onChange={(event) =>
                  handleVariantChange(
                    variant.name,
                    event.target.value
                  )
                }
                className="w-full rounded-lg border border-gray-300 bg-white p-2 text-black focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
              >
                <option value="" className="bg-white text-black">
                  Choose {variant.name}
                </option>

                {variant.options.map((option) => (
                  <option
                    key={option}
                    value={option}
                    className="bg-white text-black"
                  >
                    {option}
                  </option>
                ))}
              </select>
            </div>
          ))}

          {variantError && (
            <p className="mt-3 text-sm font-medium text-red-600">
              {variantError}
            </p>
          )}

          {/* Quantity selector */}
          <div className="mt-6">
            <label className="block font-medium text-gray-700">
              Quantity
            </label>

            <div className="mt-2 flex items-center gap-4">
              <div className="flex items-center overflow-hidden rounded-lg border border-gray-300">
                <button
                  type="button"
                  onClick={decreaseQuantity}
                  disabled={quantity <= 1 || product.stock <= 0}
                  aria-label="Decrease quantity"
                  className="h-10 w-11 text-lg font-semibold text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>

                <span
                  className="flex h-10 min-w-12 items-center justify-center border-x border-gray-300 px-3 font-semibold text-gray-800"
                  aria-live="polite"
                >
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={increaseQuantity}
                  disabled={
                    quantity >= product.stock || product.stock <= 0
                  }
                  aria-label="Increase quantity"
                  className="h-10 w-11 text-lg font-semibold text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
              </div>

              <span className="text-sm text-gray-500">
                {product.stock > 0
                  ? `${product.stock} available`
                  : "Unavailable"}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="mt-8 w-full rounded-lg bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:bg-gray-400"
          >
            {product.stock > 0
              ? "Add to Cart"
              : "Out of Stock"}
          </button>

          {/* Wishlist toggle */}
          <button
            type="button"
            onClick={() => toggleWishlist(product._id)}
            aria-pressed={isWishlisted}
            className={`mt-3 w-full rounded-lg border py-3 font-semibold transition ${
              isWishlisted
                ? "border-red-300 bg-red-50 text-red-600 hover:bg-red-100"
                : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {isWishlisted
              ? "❤️ Remove from Wishlist"
              : "♡ Add to Wishlist"}
          </button>
        </div>
      </div>

      {/* Customer reviews */}
      <section className="mx-auto mt-12 max-w-5xl rounded-xl bg-white p-5 shadow-sm sm:p-8">
        <h2 className="text-2xl font-bold text-gray-800">
          Customer Reviews
        </h2>

        <p className="mt-2 text-gray-600">
          Average Rating: {(product.rating || 0).toFixed(1)} / 5
        </p>

        {reviewMessage && (
          <p className="mt-4 text-sm text-blue-600">
            {reviewMessage}
          </p>
        )}

        <div className="mt-6 space-y-5">
          {reviews.length === 0 ? (
            <p className="text-gray-500">
              No reviews yet.
            </p>
          ) : (
            reviews.map((review) => (
              <div
                key={review._id}
                className="border-b border-gray-200 pb-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-gray-800">
                    {review.user?.name || "Customer"}
                  </p>

                  <span className="text-sm text-gray-500">
                    {new Date(
                      review.createdAt
                    ).toLocaleDateString()}
                  </span>
                </div>

                {editingReviewId === review._id ? (
                  <div className="mt-4 space-y-3">
                    <label className="block text-sm font-medium text-gray-700">
                      Rating
                    </label>

                    <select
                      value={editRating}
                      onChange={(event) =>
                        setEditRating(
                          Number(event.target.value)
                        )
                      }
                      className="w-full rounded-lg border p-2"
                    >
                      {[5, 4, 3, 2, 1].map((rating) => (
                        <option key={rating} value={rating}>
                          {rating} Star
                          {rating > 1 ? "s" : ""}
                        </option>
                      ))}
                    </select>

                    <label className="block text-sm font-medium text-gray-700">
                      Review
                    </label>

                    <textarea
                      value={editComment}
                      onChange={(event) =>
                        setEditComment(event.target.value)
                      }
                      maxLength={1000}
                      rows={4}
                      className="w-full rounded-lg border p-3"
                    />

                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={() =>
                          handleUpdateReview(review._id)
                        }
                        disabled={reviewLoading}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        {reviewLoading
                          ? "Saving..."
                          : "Save Changes"}
                      </button>

                      <button
                        onClick={() => setEditingReviewId("")}
                        disabled={reviewLoading}
                        className="rounded-lg border px-4 py-2 text-sm font-semibold text-gray-700"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="mt-2 text-yellow-500">
                      {"★".repeat(review.rating)}
                      {"☆".repeat(5 - review.rating)}
                    </p>

                    <p className="mt-2 text-gray-600">
                      {review.comment}
                    </p>

                    {review.isVerifiedPurchase && (
                      <p className="mt-2 text-sm font-medium text-green-600">
                        ✓ Verified Purchase
                      </p>
                    )}

                    {currentUserId &&
                      review.user?._id === currentUserId && (
                        <div className="mt-4 flex gap-3">
                          <button
                            onClick={() => {
                              setEditingReviewId(review._id);
                              setEditRating(review.rating);
                              setEditComment(review.comment);
                              setReviewMessage("");
                            }}
                            className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() =>
                              handleDeleteReview(review._id)
                            }
                            disabled={reviewLoading}
                            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
