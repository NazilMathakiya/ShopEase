
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import useCartStore from "@/store/useCartStore";

// Prices are rupees with up to 2 decimals, but JS floats cannot store most of
// them exactly (e.g. 100.99 + 2547.83 === 2648.8199999999997). Every amount is
// rounded to whole paise before it is summed or shown.
function toPaise(amount: number): number {
  return Math.round(amount * 100);
}

function formatPrice(amount: number): string {
  return (toPaise(amount) / 100).toFixed(2);
}

function CartProductImage({ image, name }: { image: string; name: string }) {
  const [imageError, setImageError] = useState(false);

  const isImageUrl =
    image?.startsWith("https://") ||
    image?.startsWith("http://") ||
    image?.startsWith("/");

  if (isImageUrl && !imageError) {
    return (
      <img
        src={image}
        alt={name}
        onError={() => setImageError(true)}
        className="h-full w-full rounded-lg object-contain p-2"
      />
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center text-3xl text-gray-400">
      {image && !isImageUrl ? image : "📦"}
    </div>
  );
}

export default function CartPage() {
  const cartItems = useCartStore((state) => state.cartItems);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const setItemStock = useCartStore((state) => state.setItemStock);

  useEffect(() => {
    let cancelled = false;

    async function loadMissingStock() {
      const itemsWithoutStock = cartItems.filter(
        (item) => typeof item.stock !== "number"
      );

      const productIds = [
        ...new Set(itemsWithoutStock.map((item) => item.productId)),
      ];

      await Promise.all(
        productIds.map(async (productId) => {
          try {
            const response = await fetch(`/api/products/${productId}`, {
              cache: "no-store",
            });

            if (!response.ok) return;

            const data = await response.json();

            if (!cancelled && typeof data.product?.stock === "number") {
              setItemStock(productId, data.product.stock);
            }
          } catch (error) {
            console.error("Unable to load cart item stock:", error);
          }
        })
      );
    }

    loadMissingStock();

    return () => {
      cancelled = true;
    };
  }, [cartItems, setItemStock]);

  const totalPrice =
    cartItems.reduce(
      (total, item) => total + toPaise(item.price * item.quantity),
      0
    ) / 100;

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-10">
      <div className="mx-auto max-w-4xl">
        <h1 className="mb-8 text-3xl font-bold text-gray-800">
          Shopping Cart
        </h1>

        {cartItems.length === 0 ? (
          <div className="rounded-xl bg-white p-10 text-center shadow-sm">
            <p className="text-lg text-gray-600">Your cart is empty.</p>

            <Link
              href="/products"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-6 py-3 text-white hover:bg-blue-700"
            >
              Continue Shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div
                  key={`${item.productId}-${item.variant}`}
                  className="flex flex-col justify-between gap-5 rounded-xl bg-white p-5 shadow-sm sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                      <CartProductImage
                        image={item.image}
                        name={item.name}
                      />
                    </div>

                    <div>
                      <h2 className="font-semibold text-gray-800">
                        {item.name}
                      </h2>

                      <p className="mt-1 text-blue-600">₹{formatPrice(item.price)}</p>

                      {item.variant && (
                        <p className="mt-1 text-sm text-gray-500">
                          Variant: {item.variant}
                        </p>
                      )}

                      {typeof item.stock === "number" && (
                        <p
                          className={`mt-1 text-xs ${
                            item.stock > 0 ? "text-gray-500" : "text-red-600"
                          }`}
                        >
                          {item.stock > 0
                            ? `Available stock: ${item.stock}`
                            : "Out of stock"}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      title="Decrease quantity"
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.variant,
                          item.quantity - 1
                        )
                      }
                      disabled={item.quantity <= 1}
                      className="rounded border px-3 py-1 text-black hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      -
                    </button>

                    <span className="min-w-6 text-center font-semibold text-black">
                      {item.quantity}
                    </span>

                    <button
                      type="button"
                      onClick={() =>
                        updateQuantity(
                          item.productId,
                          item.variant,
                          item.quantity + 1
                        )
                      }
                      disabled={
                        typeof item.stock !== "number" ||
                        item.stock <= 0 ||
                        item.quantity >= item.stock
                      }
                      title={
                        typeof item.stock !== "number"
                          ? "Checking available stock..."
                          : item.stock <= 0
                            ? "Out of stock"
                            : item.quantity >= item.stock
                              ? "Maximum available stock reached"
                              : "Increase quantity"
                      }
                      className="rounded border px-3 py-1 text-black hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      +
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        removeFromCart(item.productId, item.variant)
                      }
                      className="ml-2 text-sm text-red-600 hover:underline"
                    >
                      Remove
                    </button>
                  </div>

                  <p className="font-bold text-gray-800">
                    ₹{formatPrice(item.price * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-xl font-bold text-black">
                Order Summary
              </h2>

              <div className="flex justify-between text-xl font-bold text-black">
                <span>Total:</span>
                <span>₹{formatPrice(totalPrice)}</span>
              </div>

              <Link
                href="/products"
                className="mt-5 inline-block text-blue-600 hover:underline"
              >
                Continue Shopping
              </Link>

              <Link
                href="/checkout"
                className="mt-6 block w-full rounded-lg bg-blue-600 px-6 py-3 text-center font-semibold text-white hover:bg-blue-700"
              >
                Proceed to Checkout
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
