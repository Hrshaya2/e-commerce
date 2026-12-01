import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { HeroCarousel } from '@/components/storefront/HeroCarousel';
import { ProductCard } from '@/components/storefront/ProductCard';
import { CategoryIconDisplay } from '@/components/shared/CategoryIconPicker';
import {
  ArrowRight,
  CheckCircle2,
  Star,
  Tag,
  Zap,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [banners, categories, brands, flashDeals, allProducts, recentReviews] = await Promise.all([
    prisma.banner.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { sortOrder: 'asc' },
    }),
    prisma.brand.findMany({ where: { featured: true }, orderBy: { name: 'asc' } }),
    prisma.product.findMany({
      where: { isFlashDeal: true },
      include: { brand: true, category: true },
      take: 4,
    }),
    prisma.product.findMany({
      include: { brand: true, category: true },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      take: 8,
    }),
    prisma.review.findMany({
      where: { approved: true },
      include: { product: { select: { name: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
      take: 3,
    }),
  ]);

  return (
    <div className="space-y-14">
      {/* Hero + 4-Pillar Trust Strip */}
      <HeroCarousel banners={banners} />

      {/* Shop by Category */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-950">Shop by Category</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Curated original electronics & everyday companion tech
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/shop?category=${cat.slug}`}
              className="group flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-blue-400 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-800 transition group-hover:bg-blue-600 group-hover:text-white">
                <CategoryIconDisplay icon={cat.icon} className="h-6 w-6" />
              </div>
              <span className="mt-3 text-xs font-medium text-slate-900 group-hover:text-blue-600">
                {cat.name}
              </span>
              <span className="mt-0.5 text-[11px] text-slate-400">
                {cat._count.products} Products
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Flash Deals Section */}
      {flashDeals.length > 0 && (
        <section className="mx-auto max-w-7xl px-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Zap className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-950">
                      Featured Deals
                    </h2>
                    <span className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                      Limited Allocation
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Direct Sri Lankan pricing with 3-month interest-free BNPL options
                  </p>
                </div>
              </div>

              <Link
                href="/shop?flash=true"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-medium text-white hover:bg-blue-600 transition"
              >
                View All Deals <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {flashDeals.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Shop by Top Brands + Promo Coupon Banner */}
      <section className="mx-auto max-w-7xl px-4 space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Shop 100% Authentic Global Brands
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {brands.map((b) => (
                <Link
                  key={b.id}
                  href={`/shop?brand=${b.slug}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium text-slate-800 transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700"
                >
                  {b.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Promo Code Callout */}
        <div
          style={{
            background: 'linear-gradient(120deg, #070d1d 0%, #0f1d3d 55%, #0b1224 100%)',
          }}
          className="relative overflow-hidden rounded-2xl px-6 py-5 text-slate-200 ring-1 ring-white/10 shadow-lg"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-blue-500/20 blur-2xl"
          />
          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/25 bg-blue-500/15 text-blue-300">
                <Tag className="h-4 w-4" />
              </div>
              <div className="text-xs sm:text-sm leading-relaxed">
                <span className="font-semibold text-white">Online Member Perks:</span>{' '}
                Apply{' '}
                <code className="mx-0.5 rounded-md border border-blue-400/30 bg-blue-500/15 px-2 py-0.5 font-mono text-xs font-medium text-blue-200">
                  DEALZ10
                </code>{' '}
                for 10% off orders above LKR 10,000, or{' '}
                <code className="mx-0.5 rounded-md border border-emerald-400/30 bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-medium text-emerald-200">
                  WELCOME500
                </code>{' '}
                for instant LKR 500 off at checkout.
              </div>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-medium text-slate-950 shadow-sm transition hover:bg-blue-50"
            >
              Shop Catalog <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured & Best Selling Gadgets */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-950">
              Best-Selling Tech & New Arrivals
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Compare specs side-by-side or add directly to your cart
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
          >
            Explore Catalog <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {allProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Verified Buyer Reviews (Trustindex Upgrade) */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" /> 4.9 / 5.0 Verified Store Rating
                </span>
              </div>
              <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">
                Loved by Gadget Buyers Across Sri Lanka
              </h2>
            </div>
            <Link
              href="/warranty"
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              View Digital Warranty Guarantee →
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {recentReviews.map((rev) => (
              <div
                key={rev.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-100 bg-slate-50/70 p-5"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-slate-700">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-200/70">
                  <div className="text-xs font-medium text-slate-900">{rev.customerName}</div>
                  <Link
                    href={`/product/${rev.product.slug}`}
                    className="text-[11px] font-semibold text-blue-600 hover:underline line-clamp-1"
                  >
                    Purchased: {rev.product.name}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
