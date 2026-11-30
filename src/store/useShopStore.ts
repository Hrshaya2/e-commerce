'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  key: string; // productId + (variantId || 'default')
  productId: string;
  slug: string;
  name: string;
  image: string;
  sku: string;
  unitPrice: number;
  originalPrice: number;
  warrantyMonths: number;
  variantId?: string;
  variantName?: string;
  maxStock: number;
  quantity: number;
}

export interface CompareProductSnapshot {
  id: string;
  slug: string;
  name: string;
  brandName: string;
  categoryName: string;
  image: string;
  price: number;
  salePrice?: number | null;
  warrantyMonths: number;
  stock: number;
  rating: number;
  specs: Record<string, string>;
}

interface ShopState {
  cart: CartItem[];
  wishlistIds: string[];
  compareItems: CompareProductSnapshot[];
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addToCart: (item: Omit<CartItem, 'key'>, openDrawer?: boolean) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  toggleCompare: (product: CompareProductSnapshot) => void;
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
}

export const useShopStore = create<ShopState>()(
  persist(
    (set, get) => ({
      cart: [],
      wishlistIds: [],
      compareItems: [],
      isCartOpen: false,

      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),

      addToCart: (item, openDrawer = true) => {
        const key = `${item.productId}::${item.variantId || 'base'}`;
        const existing = get().cart.find((c) => c.key === key);
        if (existing) {
          const nextQty = Math.min(existing.quantity + item.quantity, item.maxStock);
          set({
            cart: get().cart.map((c) => (c.key === key ? { ...c, quantity: nextQty } : c)),
            isCartOpen: openDrawer ? true : get().isCartOpen,
          });
        } else {
          set({
            cart: [...get().cart, { ...item, key }],
            isCartOpen: openDrawer ? true : get().isCartOpen,
          });
        }
      },

      updateQuantity: (key, quantity) => {
        if (quantity <= 0) {
          set({ cart: get().cart.filter((c) => c.key !== key) });
          return;
        }
        set({
          cart: get().cart.map((c) =>
            c.key === key ? { ...c, quantity: Math.min(quantity, c.maxStock) } : c
          ),
        });
      },

      removeFromCart: (key) => {
        set({ cart: get().cart.filter((c) => c.key !== key) });
      },

      clearCart: () => set({ cart: [] }),

      toggleWishlist: (productId) => {
        const exists = get().wishlistIds.includes(productId);
        set({
          wishlistIds: exists
            ? get().wishlistIds.filter((id) => id !== productId)
            : [...get().wishlistIds, productId],
        });
      },

      toggleCompare: (product) => {
        const exists = get().compareItems.some((p) => p.id === product.id);
        if (exists) {
          set({ compareItems: get().compareItems.filter((p) => p.id !== product.id) });
        } else {
          const current = get().compareItems;
          const trimmed = current.length >= 4 ? current.slice(1) : current;
          set({ compareItems: [...trimmed, product] });
        }
      },

      removeFromCompare: (productId) => {
        set({ compareItems: get().compareItems.filter((p) => p.id !== productId) });
      },

      clearCompare: () => set({ compareItems: [] }),
    }),
    {
      name: 'electrodealz-shop-storage',
      partialize: (state) => ({
        cart: state.cart,
        wishlistIds: state.wishlistIds,
        compareItems: state.compareItems,
      }),
    }
  )
);
