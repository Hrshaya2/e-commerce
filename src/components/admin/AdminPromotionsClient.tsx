'use client';

import React, { useState } from 'react';
import { formatLKR } from '@/lib/format';
import { Megaphone, Tag, Trash2 } from 'lucide-react';

interface CouponRow {
  id: string;
  code: string;
  description: string | null;
  discountType: string;
  discountValue: number;
  minOrderAmount: number;
  maxDiscount: number | null;
  isActive: boolean;
  usageCount: number;
}

interface BannerRow {
  id: string;
  title: string;
  subtitle: string;
  badgeText: string | null;
  ctaText: string;
  ctaLink: string;
  imageUrl: string;
  isActive: boolean;
}

export function AdminPromotionsClient({
  initialCoupons,
  initialBanners,
}: {
  initialCoupons: CouponRow[];
  initialBanners: BannerRow[];
}) {
  const [coupons, setCoupons] = useState<CouponRow[]>(initialCoupons);
  const [banners, setBanners] = useState<BannerRow[]>(initialBanners);

  // Coupon form
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('PERCENTAGE');
  const [discountValue, setDiscountValue] = useState('10');
  const [minOrderAmount, setMinOrderAmount] = useState('10000');
  const [maxDiscount, setMaxDiscount] = useState('2500');
  const [description, setDescription] = useState('');

  // Banner form
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerSubtitle, setBannerSubtitle] = useState('');
  const [badgeText, setBadgeText] = useState('WEEKEND GADGET DROP');
  const [ctaText, setCtaText] = useState('Shop Deal');
  const [ctaLink, setCtaLink] = useState('/shop?flash=true');
  const [imageUrl, setImageUrl] = useState('');

  const createCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        discountType,
        discountValue: Number(discountValue),
        minOrderAmount: Number(minOrderAmount),
        maxDiscount: maxDiscount ? Number(maxDiscount) : null,
        description,
      }),
    });
    const data = await res.json();
    if (res.ok && data.coupon) {
      setCoupons([data.coupon, ...coupons]);
      setCode('');
      setDescription('');
    }
  };

  const toggleCoupon = async (id: string, isActive: boolean) => {
    const res = await fetch('/api/coupons', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, isActive }),
    });
    if (res.ok) {
      setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, isActive } : c)));
    }
  };

  const deleteCoupon = async (id: string) => {
    const res = await fetch(`/api/coupons?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      setCoupons((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const createBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/banners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: bannerTitle,
        subtitle: bannerSubtitle,
        badgeText,
        ctaText,
        ctaLink,
        imageUrl,
      }),
    });
    const data = await res.json();
    if (res.ok && data.banner) {
      setBanners([data.banner, ...banners]);
      setBannerTitle('');
      setBannerSubtitle('');
      setImageUrl('');
    }
  };

  const toggleBanner = async (id: string, isActive: boolean) => {
    const res = await fetch('/api/banners', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, isActive }),
    });
    if (res.ok) {
      setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, isActive } : b)));
    }
  };

  const deleteBanner = async (id: string) => {
    const res = await fetch(`/api/banners?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      setBanners((prev) => prev.filter((b) => b.id !== id));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Promotions, Coupons & Hero Banners</h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Launch discount codes with cap rules and manage live homepage hero slides
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Promo Coupons */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-slate-950">
            <Tag className="h-4 w-4 text-blue-600" /> Discount Promo Codes ({coupons.length})
          </div>

          <form onSubmit={createCoupon} className="grid grid-cols-2 gap-2.5 text-xs">
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="Code (e.g. AVURUDU15)"
              className="rounded-xl border border-slate-200 px-3 py-2 font-bold uppercase"
            />
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold"
            >
              <option value="PERCENTAGE">Percentage (%)</option>
              <option value="FIXED">Flat LKR Discount</option>
            </select>
            <div>
              <label className="text-[10px] font-bold text-slate-400">Discount Value</label>
              <input
                type="number"
                required
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400">Min Cart LKR</label>
              <input
                type="number"
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 font-bold"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400">Max Cap LKR (Optional)</label>
              <input
                type="number"
                value={maxDiscount}
                onChange={(e) => setMaxDiscount(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-400">Description</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="10% Payday Promo"
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <button
              type="submit"
              className="col-span-2 rounded-xl bg-slate-900 py-2.5 font-medium text-white hover:bg-blue-600"
            >
              + Create Promo Code
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {coupons.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-3 text-xs">
                <div>
                  <span className="rounded bg-blue-50 px-2 py-0.5 font-semibold tracking-tight text-blue-700">
                    {c.code}
                  </span>
                  <span className="ml-2 font-bold text-slate-700">
                    {c.discountType === 'PERCENTAGE'
                      ? `${c.discountValue}% OFF`
                      : `${formatLKR(c.discountValue)} OFF`}
                  </span>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    Min {formatLKR(c.minOrderAmount)}
                    {c.maxDiscount ? ` • Cap ${formatLKR(c.maxDiscount)}` : ''} • Used{' '}
                    {c.usageCount}x
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => toggleCoupon(c.id, !c.isActive)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                      c.isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCoupon(c.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Homepage Hero Banners */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-slate-950">
            <Megaphone className="h-4 w-4 text-indigo-600" /> Storefront Hero Slides ({banners.length})
          </div>

          <form onSubmit={createBanner} className="space-y-2.5 text-xs">
            <input
              type="text"
              required
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              placeholder="Top Badge (e.g. KOKO 0% PAYDAY SALE)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-bold uppercase"
            />
            <input
              type="text"
              required
              value={bannerTitle}
              onChange={(e) => setBannerTitle(e.target.value)}
              placeholder="Headline Title"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-bold"
            />
            <input
              type="text"
              required
              value={bannerSubtitle}
              onChange={(e) => setBannerSubtitle(e.target.value)}
              placeholder="Supporting subtitle..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
                placeholder="CTA Button Label"
                className="rounded-xl border border-slate-200 px-3 py-2"
              />
              <input
                type="text"
                value={ctaLink}
                onChange={(e) => setCtaLink(e.target.value)}
                placeholder="Target URL (/shop)"
                className="rounded-xl border border-slate-200 px-3 py-2"
              />
            </div>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Hero Image URL (Optional)"
              className="w-full rounded-xl border border-slate-200 px-3 py-2"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-indigo-600 py-2.5 font-medium text-white hover:bg-indigo-700"
            >
              + Publish Hero Slide
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {banners.map((b) => (
              <div key={b.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={b.imageUrl}
                    alt={b.title}
                    className="h-11 w-14 rounded-lg object-cover bg-slate-100 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="truncate font-medium text-slate-900">{b.title}</div>
                    <div className="truncate text-[11px] text-slate-400">{b.ctaLink}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleBanner(b.id, !b.isActive)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                      b.isActive
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {b.isActive ? 'Live' : 'Hidden'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteBanner(b.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
