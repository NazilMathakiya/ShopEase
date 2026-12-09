
"use client";

import { useEffect } from "react";
import useCartStore from "@/store/useCartStore";

export default function CartToast() {
  const cartToast = useCartStore((state) => state.cartToast);
  const clearCartToast = useCartStore((state) => state.clearCartToast);

  useEffect(() => {
    if (!cartToast) return;

    const timeout = window.setTimeout(() => {
      clearCartToast(cartToast.id);
    }, 2500);

    return () => window.clearTimeout(timeout);
  }, [cartToast, clearCartToast]);

  if (!cartToast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed right-5 top-5 z-[100] flex items-center gap-3 rounded-lg bg-green-600 px-5 py-3 text-sm font-semibold text-white shadow-lg"
    >
      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-green-600">
        ✓
      </span>

      <span>{cartToast.message}</span>
    </div>
  );
}
