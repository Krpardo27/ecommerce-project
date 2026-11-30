import { create } from "zustand";
import { Product } from "@/src/generated/prisma/client";
import { CartItem } from "./types";
<<<<<<< HEAD
import { persist } from "zustand/middleware";

interface Store {
  cart: CartItem[];
  hydrated: boolean;

  addToCart: (product: Product) => void;
  increaseQuantity: (id: Product["id"]) => void;
=======
import { createJSONStorage, persist } from "zustand/middleware";
import { MAX_LINES, MAX_QUANTITY, restoreCart } from "./features/cart/rules";
import { z } from "zod";

type AddResult =
  | { status: "added"; quantity: number }
  | { status: "quantity-limit" | "line-limit" | "stock-limit" | "invalid" };

interface Store {
  cart: CartItem[];
  requestKey: string | null;
  hydrated: boolean;

  addToCart: (product: Omit<CartItem, "quantity">, availableStock: number) => AddResult;
  increaseQuantity: (id: Product["id"], availableStock: number) => void;
>>>>>>> origin/23-nov
  decreaseQuantity: (id: Product["id"]) => void;
  removeItem: (id: Product["id"]) => void;
  clearCart: () => void;

  setHydrated: () => void;
}

<<<<<<< HEAD
export const useStore = create<Store>()(
  persist(
    (set) => ({
      cart: [],
=======
export const CART_STORAGE = "cart-storage";
let lastSnapshot: string | null | undefined;

export function syncCart() {
  if (typeof window === "undefined") return;
  try {
    if (
      useStore.getState().hydrated &&
      window.localStorage.getItem(CART_STORAGE) === lastSnapshot
    )
      return;
  } catch {
    if (useStore.getState().hydrated) return;
  }
  // El adaptador local es síncrono: tras rehydrate, getState ya refleja el último carrito.
  void useStore.persist.rehydrate();
}

export function clearConfirmedCart(requestKey: string) {
  syncCart();
  if (useStore.getState().requestKey === requestKey)
    useStore.getState().clearCart();
}

export const useStore = create<Store>()(
  persist(
    (set, get) => ({
      cart: [],
      requestKey: null,
>>>>>>> origin/23-nov
      hydrated: false,

      setHydrated: () => set({ hydrated: true }),

<<<<<<< HEAD
      addToCart: (product) => {
        const { id, name, price, discountPrice, image } = product;

        set((state) => {
          const existing = state.cart.find((item) => item.id === id);

          if (existing) {
            return {
              cart: state.cart.map((item) =>
                item.id === id
                  ? { ...item, quantity: item.quantity + 1 }
                  : item,
              ),
            };
          }

          return {
            cart: [
              ...state.cart,
              {
                id,
                name,
                price: Number(price),
                discountPrice,
                image,
                quantity: 1,
              },
            ],
          };
        });
      },
      increaseQuantity: (id) => {
        set((state) => ({
          cart: state.cart.map((item) =>
            item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
          ),
        }));
      },
      decreaseQuantity: (id) => {
        set((state) => ({
          cart: state.cart
            .map((item) =>
              item.id === id ? { ...item, quantity: item.quantity - 1 } : item,
            )
            .filter((item) => item.quantity > 0),
        }));
      },
      removeItem: (id) => {
        set((state) => ({
          cart: state.cart.filter((item) => item.id !== id),
        }));
      },
      clearCart: () => set({ cart: [] }),
    }),
    {
      name: "cart-storage",
      onRehydrateStorage: () => (state) => {
        state?.setHydrated();
=======
      addToCart: (product, availableStock) => {
        syncCart();
        const { id, name, price, discountPrice, image } = product;

        const { cart } = get();
        const existing = cart.find((item) => item.id === id);
        if (existing && existing.quantity >= MAX_QUANTITY)
          return { status: "quantity-limit" };
        if ((existing?.quantity ?? 0) >= availableStock)
          return { status: "stock-limit" };
        if (existing) {
          const quantity = existing.quantity + 1;
          set({
            requestKey: crypto.randomUUID(),
            cart: cart.map((item) =>
              item.id === id ? { ...item, quantity } : item,
            ),
          });
          return { status: "added", quantity };
        }
        if (cart.length >= MAX_LINES) return { status: "line-limit" };
        const [line] = restoreCart([
          { id, name, price, discountPrice, image, quantity: 1 },
        ]);
        if (!line) return { status: "invalid" };
        set({ requestKey: crypto.randomUUID(), cart: [...cart, line] });
        return { status: "added", quantity: 1 };
      },
      increaseQuantity: (id, availableStock) => {
        syncCart();
        set((state) => {
          const item = state.cart.find((line) => line.id === id);
          if (
            !item ||
            item.quantity >= MAX_QUANTITY ||
            item.quantity >= availableStock
          )
            return state;
          return {
            requestKey: crypto.randomUUID(),
            cart: state.cart.map((line) =>
              line.id === id ? { ...line, quantity: line.quantity + 1 } : line,
            ),
          };
        });
      },
      decreaseQuantity: (id) => {
        syncCart();
        set((state) =>
          !state.cart.some((i) => i.id === id)
            ? state
            : {
                requestKey: crypto.randomUUID(),
                cart: state.cart
                  .map((item) =>
                    item.id === id
                      ? { ...item, quantity: item.quantity - 1 }
                      : item,
                  )
                  .filter((item) => item.quantity > 0),
              },
        );
      },
      removeItem: (id) => {
        syncCart();
        set((state) =>
          !state.cart.some((i) => i.id === id)
            ? state
            : {
                requestKey: crypto.randomUUID(),
                cart: state.cart.filter((item) => item.id !== id),
              },
        );
      },
      clearCart: () => set({ cart: [], requestKey: null }),
    }),
    {
      name: CART_STORAGE,
      skipHydration: true,
      storage: createJSONStorage(() => ({
        getItem: (key) => {
          try {
            lastSnapshot = window.localStorage.getItem(key);
            return lastSnapshot;
          } catch {
            return null;
          }
        },
        setItem: (key, value) => {
          try {
            window.localStorage.setItem(key, value);
            lastSnapshot = value;
          } catch {
            /* Keep the in-memory cart. */
          }
        },
        removeItem: (key) => {
          try {
            window.localStorage.removeItem(key);
          } catch {
            /* Storage may be disabled. */
          }
        },
      })),
      partialize: ({ cart, requestKey }) => ({ cart, requestKey }),
      merge: (raw, state) => {
        const saved = z
          .object({ cart: z.unknown(), requestKey: z.unknown().optional() })
          .safeParse(raw);
        const cart = restoreCart(saved.success ? saved.data.cart : null);
        const key = z
          .uuid()
          .safeParse(saved.success ? saved.data.requestKey : null);
        return {
          ...state,
          cart,
          requestKey: cart.length
            ? key.success
              ? key.data
              : crypto.randomUUID()
            : null,
        };
      },
      onRehydrateStorage: (initial) => () => {
        if (!initial.hydrated) initial.setHydrated();
>>>>>>> origin/23-nov
      },
    },
  ),
);
