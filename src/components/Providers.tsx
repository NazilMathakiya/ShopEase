
"use client";

import { SessionProvider } from "next-auth/react";
import CartSync from "@/components/CartSync";
import WishlistSync from "@/components/WishlistSync";
import CartToast from "@/components/CartToast";

type ProvidersProps = {
  children: React.ReactNode;
};

export default function Providers({ children }: ProvidersProps) {
  return (
    <SessionProvider>
      <CartSync />
      <WishlistSync />
      <CartToast />
      {children}
    </SessionProvider>
  );
}
