import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product, CartItem } from "../lib/types.ts";

interface CartStore {
  items: CartItem[];
  addItem: (product: Product) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
  isInCart: (productId: string) => boolean;
  getTotal: () => number;
  getCount: () => number;
}

const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product) => {
        const exists = get().items.some((i) => i.product.id === product.id);
        if (!exists) {
          set({ items: [...get().items, { product }] });
        }
      },

      removeItem: (productId) =>
        set({ items: get().items.filter((i) => i.product.id !== productId) }),

      clearCart: () => set({ items: [] }),

      isInCart: (productId) =>
        get().items.some((i) => i.product.id === productId),

      getTotal: () =>
        get().items.reduce((acc, i) => acc + i.product.priceArs, 0),

      getCount: () => get().items.length,
    }),
    { name: "cart-storage" }
  )
);

export default useCartStore;
