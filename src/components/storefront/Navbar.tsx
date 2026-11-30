'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useShopStore } from '@/store/useShopStore';
import { formatLKR } from '@/lib/format';
import { DEFAULT_STORE_SETTINGS, StoreSettingsRecord } from '@/lib/settings';
import {
  ArrowLeftRight,
  Cpu,
  Heart,
  MapPin,
  Menu,
  PackageSearch,
  Phone,
  Search,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
  Zap,
} from 'lucide-react';

interface SearchResultItem {
  id: string;
  name: string;
  slug: string;
  sku: string;
  price: number;
  salePrice?: number | null;
  stock: number;
  image: string;
  brandName: string;
  categoryName: string;
}

const QUICK_CATEGORIES = [
  { label: 'All Gadgets', href: '/shop' },
  { label: 'Flash Deals', href: '/shop?flash=true', hot: true },
  { label: 'Smartwatches', href: '/shop?category=smartwatches' },
  { label: 'Earbuds & Audio', href: '/shop?category=earbuds-audio' },
  { label: 'Speakers', href: '/shop?category=speakers' },
  { label: 'Power & GaN Chargers', href: '/shop?category=power-chargers' },
  { label: 'Smart Home & Wi-Fi', href: '/shop?category=smart-home-routers' },
  { label: 'Creator Gear', href: '/shop?category=accessories' },
];

export function Navbar({ siteData = DEFAULT_STORE_SETTINGS }: { siteData?: StoreSettingsRecord }) {
  const pathname = usePathname();
  const router = useRouter();
  const { cart, wishlistIds, compareItems, openCart } = useShopStore();

  const [hydrated, setHydrated] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        const data = await res.json();
        setResults(data.results || []);
        setShowDropdown(true);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 180);

    return () => clearTimeout(timer);
  }, [query]);

  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const cartCount = hydrated ? cart.reduce((acc, item) => acc + item.quantity, 0) : 0;
  const wishlistCount = hydrated ? wishlistIds.length : 0;
  const compareCount = hydrated ? compareItems.length : 0;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setShowDropdown(false);
    router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      {/* Top Announcement / Trust Strip */}
      <div className="bg-slate-950 text-slate-200 text-[11px] sm:text-xs">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            {siteData.announcementText && (
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-400">
                <ShieldCheck className="h-3.5 w-3.5" /> {siteData.announcementText}
              </span>
            )}
            {siteData.deliveryPromiseText && (
              <span className="hidden md:inline-flex items-center gap-1.5">
                <Truck className="h-3.5 w-3.5 text-blue-400" /> {siteData.deliveryPromiseText}
              </span>
            )}
            <span className="hidden xl:inline-flex items-center gap-1.5 text-amber-300 font-medium">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> 4.9/5 Verified Rating
            </span>
          </div>

          <div className="flex items-center gap-5 text-[11px] font-medium">
            {siteData.phone && (
              <a
                href={`tel:${siteData.phone.replace(/\s+/g, '')}`}
                className="hidden sm:inline-flex items-center gap-1 text-slate-300 hover:text-white transition"
              >
                <Phone className="h-3 w-3 text-slate-400" />
                {siteData.phone}
              </a>
            )}
            <Link
              href="/track-order"
              className="hover:text-white inline-flex items-center gap-1.5 transition"
            >
              <PackageSearch className="h-3.5 w-3.5 text-blue-400" />
              Track Order
            </Link>
            <Link
              href="/warranty"
              className="hover:text-white inline-flex items-center gap-1.5 transition"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              Warranty Support
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5">
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link href="/" className="flex items-center gap-2.5">
            {siteData.logoUrl ? (
              <img
                src={siteData.logoUrl}
                alt={siteData.storeName}
                className="h-9 w-auto max-w-[140px] object-contain"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-white">
                <Cpu className="h-4 w-4" />
              </div>
            )}
            <div>
              <span className="text-lg sm:text-[19px] font-semibold tracking-tight text-slate-950">
                {siteData.storeName}
              </span>
              {siteData.tagline && (
                <span className="hidden sm:block text-[10px] font-normal tracking-wide text-slate-500 -mt-1">
                  {siteData.tagline}
                </span>
              )}
            </div>
          </Link>
        </div>

        {/* Live Instant Autocomplete Search */}
        <div ref={searchBoxRef} className="relative hidden md:block flex-1 max-w-xl">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onFocus={() => query.trim().length >= 2 && setShowDropdown(true)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search earbuds, smartwatches, Anker, JBL, 100W GaN..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-24 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-600 transition"
            >
              Search
            </button>
          </form>

          {/* Instant Results Dropdown */}
          {showDropdown && (
            <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
              {searching ? (
                <div className="p-4 text-center text-xs text-slate-500">Searching gadgets...</div>
              ) : results.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500">
                  No matching gadgets found for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
                  {results.map((item) => {
                    const effective = item.salePrice ?? item.price;
                    return (
                      <Link
                        key={item.id}
                        href={`/product/${item.slug}`}
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 transition"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-12 w-12 rounded-lg object-cover bg-slate-100 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-medium uppercase text-blue-600">
                            {item.brandName} • {item.categoryName}
                          </div>
                          <div className="truncate text-xs font-medium text-slate-900">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {item.stock > 0 ? (
                              <span className="text-emerald-600 font-medium">In Stock</span>
                            ) : (
                              <span className="text-amber-600 font-medium">Waitlist Open</span>
                            )}
                          </div>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <div className="text-xs font-semibold text-slate-950">
                            {formatLKR(effective)}
                          </div>
                          {item.salePrice && item.salePrice < item.price && (
                            <div className="text-[11px] text-slate-400 line-through">
                              {formatLKR(item.price)}
                            </div>
                          )}
                        </div>
                      </Link>
                    );
                  })}
                  <button
                    type="button"
                    onClick={handleSearchSubmit}
                    className="w-full bg-slate-50 py-2.5 text-center text-xs font-medium text-blue-600 hover:bg-blue-50"
                  >
                    View all results for &ldquo;{query}&rdquo; →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Icons: Compare, Wishlist, Cart */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <Link
            href="/compare"
            className="relative flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50/50"
            title="Compare Gadgets"
          >
            <ArrowLeftRight className="h-4 w-4 text-slate-700" />
            <span className="hidden xl:inline">Compare</span>
            {compareCount > 0 && (
              <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-blue-600 px-1 text-[10px] font-semibold text-white">
                {compareCount}
              </span>
            )}
          </Link>

          <Link
            href="/wishlist"
            className="relative flex items-center gap-1.5 rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-700 hover:border-rose-300 hover:bg-rose-50/50"
            title="Saved Wishlist"
          >
            <Heart className="h-4 w-4 text-slate-700" />
            <span className="hidden xl:inline">Wishlist</span>
            {wishlistCount > 0 && (
              <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-semibold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={openCart}
            className="flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-blue-600"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-blue-500 px-1.5 text-[11px] font-semibold text-white tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="px-4 pb-3 md:hidden">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search gadgets, brands, or model..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-20 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-lg bg-slate-900 px-3 py-1 text-[11px] font-medium text-white"
          >
            Go
          </button>
        </form>
      </div>

      {/* Desktop Category Navigation Bar */}
      <nav className="hidden lg:block border-t border-slate-100 bg-slate-50/70">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2">
          <div className="flex items-center gap-1 overflow-x-auto">
            {QUICK_CATEGORIES.map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition whitespace-nowrap ${
                  cat.hot
                    ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                    : 'text-slate-700 hover:bg-white hover:text-blue-600'
                }`}
              >
                {cat.hot && <Zap className="h-3.5 w-3.5 text-blue-600" />}
                {cat.label}
              </Link>
            ))}
          </div>

          {siteData.shortAddress && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 shrink-0">
              <MapPin className="h-3.5 w-3.5 text-blue-600" />
              {siteData.googleMapsUrl ? (
                <a
                  href={siteData.googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-slate-900 transition"
                >
                  {siteData.shortAddress}
                </a>
              ) : (
                <span>{siteData.shortAddress}</span>
              )}
            </div>
          )}
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden space-y-2">
          <div className="grid grid-cols-2 gap-2">
            {QUICK_CATEGORIES.map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50"
              >
                {cat.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-medium text-slate-600">
            <Link href="/track-order" onClick={() => setMobileMenuOpen(false)}>
              Track Order
            </Link>
            <Link href="/warranty" onClick={() => setMobileMenuOpen(false)}>
              Warranty Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
