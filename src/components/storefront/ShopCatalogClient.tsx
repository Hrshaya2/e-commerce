'use client';

import React, { useMemo, useState } from 'react';
import { ProductCard, ProductCardData } from './ProductCard';
import { formatLKR } from '@/lib/format';
import { Filter, RotateCcw, Search, SlidersHorizontal, Zap } from 'lucide-react';

interface Props {
  initialProducts: ProductCardData[];
  categories: Array<{ id: string; name: string; slug: string }>;
  brands: Array<{ id: string; name: string; slug: string }>;
  initialCategory?: string;
  initialBrand?: string;
  initialQuery?: string;
  initialFlash?: boolean;
}

export function ShopCatalogClient({
  initialProducts,
  categories,
  brands,
  initialCategory = '',
  initialBrand = '',
  initialQuery = '',
  initialFlash = false,
}: Props) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(
    initialBrand ? [initialBrand] : []
  );
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [maxPrice, setMaxPrice] = useState<number>(60000);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [flashOnly, setFlashOnly] = useState<boolean>(initialFlash);
  const [minWarranty, setMinWarranty] = useState<number>(0);
  const [sortBy, setSortBy] = useState<string>('featured');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const toggleBrand = (slug: string) => {
    setSelectedBrands((prev) =>
      prev.includes(slug) ? prev.filter((b) => b !== slug) : [...prev, slug]
    );
  };

  const resetAllFilters = () => {
    setSelectedCategory('');
    setSelectedBrands([]);
    setSearchQuery('');
    setMaxPrice(60000);
    setInStockOnly(false);
    setFlashOnly(false);
    setMinWarranty(0);
    setSortBy('featured');
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = initialProducts.filter((p) => {
      const effectivePrice = p.salePrice ?? p.price;
      if (selectedCategory && p.category.slug !== selectedCategory) return false;
      if (selectedBrands.length > 0 && !selectedBrands.includes(p.brand.slug)) return false;
      if (effectivePrice > maxPrice) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (flashOnly && !p.isFlashDeal) return false;
      if (minWarranty > 0 && p.warrantyMonths < minWarranty) return false;

      if (q) {
        const haystack = `${p.name} ${p.sku} ${p.brand.name} ${p.category.name} ${p.specs}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const priceA = a.salePrice ?? a.price;
      const priceB = b.salePrice ?? b.price;
      if (sortBy === 'price-asc') return priceA - priceB;
      if (sortBy === 'price-desc') return priceB - priceA;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'discount') {
        const discA = a.salePrice ? (a.price - a.salePrice) / a.price : 0;
        const discB = b.salePrice ? (b.price - b.salePrice) / b.price : 0;
        return discB - discA;
      }
      return b.stock - a.stock;
    });
  }, [
    initialProducts,
    selectedCategory,
    selectedBrands,
    searchQuery,
    maxPrice,
    inStockOnly,
    flashOnly,
    minWarranty,
    sortBy,
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Explore Tech & Gadgets</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Showing <strong>{filteredProducts.length}</strong> genuine products with instant spec
            filtering
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 lg:hidden"
          >
            <Filter className="h-4 w-4 text-blue-600" />
            Filters
          </button>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-400 hidden sm:block" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 focus:border-blue-500 focus:outline-none"
            >
              <option value="featured">Sort: Featured & In-Stock</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="discount">Biggest Discount %</option>
              <option value="rating">Highest Buyer Rating</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar Facet Filters */}
        <aside
          className={`lg:col-span-3 space-y-5 ${
            mobileFiltersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-slate-900">
                Instant Filters
              </span>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
              >
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            </div>

            {/* Keyword Filter */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by model, ANC, IP67..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            {/* Quick Toggles */}
            <div className="space-y-2.5 pt-1">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50">
                <span>In-Stock Only</span>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="h-4 w-4 rounded accent-blue-600"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-amber-200 bg-amber-50/50 px-3 py-2 text-xs font-bold text-slate-900 hover:bg-amber-50">
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                  Flash Deals Only
                </span>
                <input
                  type="checkbox"
                  checked={flashOnly}
                  onChange={(e) => setFlashOnly(e.target.checked)}
                  className="h-4 w-4 rounded accent-amber-500"
                />
              </label>
            </div>

            {/* Categories */}
            <div>
              <h3 className="text-xs font-medium text-slate-900 mb-2">Category</h3>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('')}
                  className={`w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                    selectedCategory === ''
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.slug)}
                    className={`w-full rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold transition ${
                      selectedCategory === cat.slug
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Max Price Slider */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-900">Max Price</span>
                <span className="font-bold text-blue-600">{formatLKR(maxPrice)}</span>
              </div>
              <input
                type="range"
                min={5000}
                max={60000}
                step={1000}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400">
                <span>LKR 5,000</span>
                <span>LKR 60,000</span>
              </div>
            </div>

            {/* Brands */}
            <div>
              <h3 className="text-xs font-medium text-slate-900 mb-2">Brand</h3>
              <div className="grid grid-cols-2 gap-1.5">
                {brands.map((brand) => {
                  const checked = selectedBrands.includes(brand.slug);
                  return (
                    <button
                      key={brand.id}
                      type="button"
                      onClick={() => toggleBrand(brand.slug)}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-bold transition text-left truncate ${
                        checked
                          ? 'border-blue-600 bg-blue-50 text-blue-700'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {brand.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Minimum Warranty */}
            <div>
              <h3 className="text-xs font-medium text-slate-900 mb-2">Minimum Warranty</h3>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'Any', val: 0 },
                  { label: '6M+', val: 6 },
                  { label: '1 Year+', val: 12 },
                  { label: '18M+', val: 18 },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => setMinWarranty(opt.val)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                      minWarranty === opt.val
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
              <p className="text-base font-medium text-slate-900">
                No gadgets match those exact filters
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Try clearing a brand or increasing your maximum price range.
              </p>
              <button
                type="button"
                onClick={resetAllFilters}
                className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
