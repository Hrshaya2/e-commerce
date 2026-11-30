'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { KokoLogo, MintpayLogo, PayzyLogo } from '@/components/shared/BrandLogos';
import { ArrowRight, ChevronLeft, ChevronRight, CreditCard, RefreshCw, ShieldCheck, Truck } from 'lucide-react';

export interface HeroBannerItem {
  id: string;
  title: string;
  subtitle: string;
  badgeText?: string | null;
  ctaText: string;
  ctaLink: string;
  imageUrl: string;
  bgGradient: string;
}

export function HeroCarousel({ banners }: { banners: HeroBannerItem[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const current = banners[index] || banners[0];
  if (!current) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 pt-5">
      <div
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${current.bgGradient} text-white shadow-xl`}
      >
        <div className="grid grid-cols-1 items-center gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:p-12">
          <div className="lg:col-span-7 space-y-4">
            {current.badgeText && (
              <span className="inline-flex items-center rounded-full border border-blue-400/30 bg-blue-500/20 px-3.5 py-1 text-[11px] font-medium uppercase tracking-wider text-blue-200">
                {current.badgeText}
              </span>
            )}
            <h1 className="text-2xl font-semibold tracking-tight leading-tight sm:text-4xl lg:text-5xl">
              {current.title}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {current.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                href={current.ctaLink}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-medium text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-500"
              >
                {current.ctaText}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
              >
                Browse All Gadgets
              </Link>
            </div>

            {/* Real BNPL Partner Logos */}
            <div className="flex flex-wrap items-center gap-2.5 pt-3 text-xs text-slate-300">
              <span>0% Installment Partners:</span>
              <span className="inline-flex h-7 items-center rounded-md bg-white px-2.5 shadow-sm">
                <KokoLogo className="h-3.5 w-auto" />
              </span>
              <span className="inline-flex h-7 items-center rounded-md bg-white px-2.5 shadow-sm">
                <MintpayLogo variant="light" className="h-3.5 w-auto" />
              </span>
              <span className="inline-flex h-7 items-center rounded-md bg-white px-2.5 shadow-sm">
                <PayzyLogo className="h-3.5 w-auto" />
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative aspect-[4/3] w-full max-w-md overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
              <img
                src={current.imageUrl}
                alt={current.title}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Controls */}
        {banners.length > 1 && (
          <div className="absolute bottom-4 right-6 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + banners.length) % banners.length)}
              className="rounded-full bg-white/15 p-1.5 text-white hover:bg-white/30"
              aria-label="Previous Slide"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % banners.length)}
              className="rounded-full bg-white/15 p-1.5 text-white hover:bg-white/30"
              aria-label="Next Slide"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* 4-Pillar Trust Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-900">100% Genuine Gear</div>
            <div className="text-[11px] text-slate-500">Sealed global & brand units</div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-900">Same-Day Colombo</div>
            <div className="text-[11px] text-slate-500">1–3 days island-wide courier</div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="rounded-xl bg-pink-50 p-2.5 text-pink-600">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-900">3× 0% BNPL Split</div>
            <div className="text-[11px] text-slate-500">Koko, Mintpay & Payzy ready</div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
            <RefreshCw className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-900">Digital Warranty</div>
            <div className="text-[11px] text-slate-500">Online RMA claim tracking</div>
          </div>
        </div>
      </div>
    </section>
  );
}
