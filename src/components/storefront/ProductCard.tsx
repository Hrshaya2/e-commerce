'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { formatLKR, getDiscountPercent, parseJsonSafe } from '@/lib/format';
import { BnplInlineBadge } from './BnplInstallmentWidget';
import { useShopStore } from '@/store/useShopStore';
import { ArrowLeftRight, BellRing, Heart, ShieldCheck, ShoppingBag, Star, Zap } from 'lucide-react';

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  salePrice?: number | null;
  stock: number;
  warrantyMonths: number;
  bnplEligible: boolean;
  isFlashDeal?: boolean;
  rating: number;
  reviewCount: number;
  images: string;
  specs: string;
  brand: { name: string; slug: string };
  category: { name: string; slug: string };
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { addToCart, wishlistIds, toggleWishlist, compareItems, toggleCompare } = useShopStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const imgs = parseJsonSafe<string[]>(product.images, []);
  const primaryImage =
    imgs[0] ||
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80';
  const specsObj = parseJsonSafe<Record<string, string>>(product.specs, {});

  const effectivePrice = product.salePrice ?? product.price;
  const discount = getDiscountPercent(product.price, product.salePrice);
  const isWishlisted = mounted && wishlistIds.includes(product.id);
  const isCompared = mounted && compareItems.some((c) => c.id === product.id);
  const outOfStock = product.stock <= 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (outOfStock) return;
    addToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: primaryImage,
      sku: product.sku,
      unitPrice: effectivePrice,
      originalPrice: product.price,
      warrantyMonths: product.warrantyMonths,
      maxStock: product.stock,
      quantity: 1,
    });
  };

  return (
    <div className="group relative flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3.5 transition-all duration-200 hover:border-slate-300 hover:shadow-md">
      {/* Top Image + Action Overlays */}
      <div>
        <div className="relative aspect-square overflow-hidden rounded-lg bg-slate-100">
          <Link href={`/product/${product.slug}`} className="block h-full w-full">
            <img
              src={primaryImage}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </Link>

          {/* Top Left Badges */}
          <div className="absolute left-2.5 top-2.5 flex flex-col gap-1">
            {discount > 0 && (
              <span className="inline-flex items-center rounded-md bg-slate-950/90 px-2 py-0.5 text-[11px] font-medium text-white tabular-nums">
                -{discount}%
              </span>
            )}
            {product.isFlashDeal && !outOfStock && (
              <span className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2 py-0.5 text-[10px] font-medium tracking-wide text-white">
                <Zap className="h-2.5 w-2.5 fill-current" /> DEAL
              </span>
            )}
            {outOfStock && (
              <span className="inline-flex items-center rounded-md bg-slate-900/90 px-2.5 py-1 text-[11px] font-medium text-white">
                Sold Out · Waitlist
              </span>
            )}
          </div>

          {/* Top Right Quick Wishlist & Compare */}
          <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              title={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
              className={`flex h-8 w-8 items-center justify-center rounded-full border shadow-sm backdrop-blur transition ${
                isWishlisted
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-white/70 bg-white/90 text-slate-600 hover:text-rose-600'
              }`}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() =>
                toggleCompare({
                  id: product.id,
                  slug: product.slug,
                  name: product.name,
                  brandName: product.brand.name,
                  categoryName: product.category.name,
                  image: primaryImage,
                  price: product.price,
                  salePrice: product.salePrice,
                  warrantyMonths: product.warrantyMonths,
                  stock: product.stock,
                  rating: product.rating,
                  specs: specsObj,
                })
              }
              title={isCompared ? 'Remove from Compare' : 'Compare Specs'}
              className={`flex h-8 w-8 items-center justify-center rounded-full border shadow-sm backdrop-blur transition ${
                isCompared
                  ? 'border-blue-300 bg-blue-600 text-white'
                  : 'border-white/70 bg-white/90 text-slate-600 hover:text-blue-600'
              }`}
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Meta Row: Brand + Rating */}
        <div className="mt-3 flex items-center justify-between text-[11px]">
          <span className="font-medium uppercase tracking-wider text-slate-500">
            {product.brand.name}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-slate-600 tabular-nums">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
            <span className="text-slate-400">({product.reviewCount})</span>
          </span>
        </div>

        {/* Title */}
        <Link
          href={`/product/${product.slug}`}
          className="mt-1 line-clamp-2 text-[14px] font-medium leading-snug text-slate-900 group-hover:text-blue-600 transition-colors"
        >
          {product.name}
        </Link>

        {/* Warranty & Stock Micro-Row */}
        <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1 text-slate-600">
            <ShieldCheck className="h-3.5 w-3.5 text-slate-500" />
            {product.warrantyMonths}M Warranty
          </span>
          <span>·</span>
          {outOfStock ? (
            <span className="font-medium text-amber-700">Restocking</span>
          ) : product.stock <= 5 ? (
            <span className="font-medium text-rose-600">Only {product.stock} left</span>
          ) : (
            <span className="font-medium text-emerald-700">In Stock</span>
          )}
        </div>
      </div>

      {/* Price + BNPL + CTA */}
      <div className="mt-3 pt-2.5 border-t border-slate-100">
        <div className="flex items-baseline gap-2 tabular-nums">
          <span className="text-base font-semibold tracking-tight text-slate-950">
            {formatLKR(effectivePrice)}
          </span>
          {product.salePrice && product.salePrice < product.price && (
            <span className="text-xs text-slate-400 line-through">
              {formatLKR(product.price)}
            </span>
          )}
        </div>

        {product.bnplEligible && <BnplInlineBadge amount={effectivePrice} />}

        {outOfStock ? (
          <Link
            href={`/product/${product.slug}`}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 py-2.5 text-xs font-bold text-slate-800 transition hover:bg-slate-100"
          >
            <BellRing className="h-4 w-4 text-amber-600" />
            Join Restock Waitlist
          </Link>
        ) : (
          <button
            type="button"
            onClick={handleQuickAdd}
            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white transition hover:bg-blue-600 active:scale-[0.99]"
          >
            <ShoppingBag className="h-4 w-4" />
            Add to Cart
          </button>
        )}
      </div>
    </div>
  );
}
