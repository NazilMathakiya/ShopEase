
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  image: string;
  variant: string;
  quantity: number;
  stock?: number;
};

type CartToast = {
  id: number;
  message: string;
};

type CartStore = {
  cartItems: CartItem[];
  wishlist: string[];
  cartToast: CartToast | null;

  addToCart: (item: CartItem) => void;
  clearCartToast: (id: number) => void;
  removeFromCart: (productId: string, variant: string) => void;
  updateQuantity: (
    productId: string,
    variant: string,
    quantity: number
  ) => void;
  setItemStock: (productId: string, stock: number) => void;
  clearCart: () => void;
  mergeCartItems: (items: CartItem[]) => void;

  toggleWishlist: (productId: string) => void;
};

let cartToastSequence = 0;

function normalizePrice(price: number): number {
  return Math.round((Number(price) + Number.EPSILON) * 100) / 100;
}

const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      cartItems: [],
      wishlist: [],
      cartToast: null,

      addToCart: (item) =>
        set((state) => {
          const normalizedItem = {
            ...item,
            price: normalizePrice(item.price),
          };

          const existingItem = state.cartItems.find(
            (cartItem) =>
              cartItem.productId === item.productId &&
              cartItem.variant === item.variant
          );

          const availableStock =
            typeof item.stock === "number"
              ? item.stock
              : existingItem?.stock;

          if (typeof availableStock === "number") {
            if (availableStock <= 0) {
              return state;
            }

            if (
              existingItem &&
              existingItem.quantity >= availableStock
            ) {
              return state;
            }

            const updatedCartItems = existingItem
              ? state.cartItems.map((cartItem) =>
                  cartItem.productId === item.productId &&
                  cartItem.variant === item.variant
                    ? {
                        ...cartItem,
                        price: normalizePrice(cartItem.price),
                        stock: availableStock,
                        quantity: Math.min(
                          availableStock,
                          cartItem.quantity + item.quantity
                        ),
                      }
                    : cartItem
                )
              : [
                  ...state.cartItems,
                  {
                    ...normalizedItem,
                    stock: availableStock,
                    quantity: Math.min(item.quantity, availableStock),
                  },
                ];

            return {
              cartItems: updatedCartItems,
              cartToast: {
                id: ++cartToastSequence,
                message: "Product added to cart successfully!",
              },
            };
          }

          const updatedCartItems = existingItem
            ? state.cartItems.map((cartItem) =>
                cartItem.productId === item.productId &&
                cartItem.variant === item.variant
                  ? {
                      ...cartItem,
                      price: normalizePrice(cartItem.price),
                      quantity: cartItem.quantity + item.quantity,
                    }
                  : cartItem
              )
            : [...state.cartItems, normalizedItem];

          return {
            cartItems: updatedCartItems,
            cartToast: {
              id: ++cartToastSequence,
              message: "Product added to cart successfully!",
            },
          };
        }),

      clearCartToast: (id) =>
        set((state) => ({
          cartToast:
            state.cartToast?.id === id ? null : state.cartToast,
        })),

      removeFromCart: (productId, variant) =>
        set((state) => ({
          cartItems: state.cartItems.filter(
            (item) =>
              item.productId !== productId || item.variant !== variant
          ),
        })),

      updateQuantity: (productId, variant, quantity) =>
        set((state) => ({
          cartItems: state.cartItems.map((item) =>
            item.productId === productId && item.variant === variant
              ? {
                  ...item,
                  quantity:
                    typeof item.stock === "number" && item.stock > 0
                      ? Math.min(item.stock, Math.max(1, quantity))
                      : Math.max(1, quantity),
                }
              : item
          ),
        })),

      setItemStock: (productId, stock) =>
        set((state) => ({
          cartItems: state.cartItems.map((item) =>
            item.productId === productId
              ? {
                  ...item,
                  stock,
                  quantity:
                    stock > 0
                      ? Math.min(item.quantity, stock)
                      : item.quantity,
                }
              : item
          ),
        })),

      clearCart: () =>
        set({
          cartItems: [],
          cartToast: null,
        }),

      mergeCartItems: (items) =>
        set((state) => {
          const mergedItems = [...state.cartItems];

          items.forEach((newItem) => {
            const normalizedItem = {
              ...newItem,
              price: normalizePrice(newItem.price),
            };

            const existingIndex = mergedItems.findIndex(
              (item) =>
                item.productId === newItem.productId &&
                item.variant === newItem.variant
            );

            if (existingIndex >= 0) {
              const existingItem = mergedItems[existingIndex];
              const stock =
                typeof newItem.stock === "number"
                  ? newItem.stock
                  : existingItem.stock;

              mergedItems[existingIndex] = {
                ...existingItem,
                price: normalizePrice(existingItem.price),
                stock,
                quantity:
                  typeof stock === "number" && stock > 0
                    ? Math.min(
                        stock,
                        existingItem.quantity + newItem.quantity
                      )
                    : existingItem.quantity,
              };
            } else {
              mergedItems.push({
                ...normalizedItem,
                quantity:
                  typeof newItem.stock === "number" && newItem.stock > 0
                    ? Math.min(newItem.quantity, newItem.stock)
                    : newItem.quantity,
              });
            }
          });

          return { cartItems: mergedItems };
        }),

      toggleWishlist: (productId) =>
        set((state) => ({
          wishlist: state.wishlist.includes(productId)
            ? state.wishlist.filter((id) => id !== productId)
            : [...state.wishlist, productId],
        })),
    }),
    {
      name: "ecommerce-store",

      partialize: (state) => ({
        cartItems: state.cartItems,
        wishlist: state.wishlist,
      }),

      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<CartStore>;

        return {
          ...currentState,
          ...persisted,
          cartToast: null,
          cartItems: Array.isArray(persisted.cartItems)
            ? persisted.cartItems.map((item) => ({
                ...item,
                price: normalizePrice(item.price),
              }))
            : currentState.cartItems,
        };
      },
    }
  )
);

export default useCartStore;
