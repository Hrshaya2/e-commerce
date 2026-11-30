'use client';

import React from 'react';
import Link from 'next/link';
import { useShopStore } from '@/store/useShopStore';
import { ProductCard, ProductCardData } from './ProductCard';
import { Heart } from 'lucide-react';

export function WishlistClient({ allProducts }: { allProducts: ProductCardData[] }) {
  const { wishlistIds } = useShopStore();
  const savedProducts = allProducts.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="border-b border-slate-200 pb-5">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-rose-600">
          <Heart className="h-4 w-4 fill-current" /> Personal Wishlist
        </div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">
          Saved Gadgets ({savedProducts.length})
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Keep track of your favorite tech deals and move them straight into your cart anytime
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <p className="text-base font-medium text-slate-900">Your wishlist is empty</p>
          <p className="mt-1 text-xs text-slate-500">
            Tap the heart icon on any gadget to save it here for later.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-block rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-medium text-white hover:bg-blue-700"
          >
            Explore Gadgets
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
