'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { KokoLogo, MintpayLogo, PayzyLogo } from '@/components/shared/BrandLogos';
import { resolveBannerTheme } from '@/lib/banner-themes';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';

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
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (banners.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % banners.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [banners.length, paused]);

  if (!banners || banners.length === 0) return null;

  const safeIndex = index % banners.length;
  const current = banners[safeIndex];
  const theme = resolveBannerTheme(current.bgGradient);
  const isLightCta = theme.ctaBg === '#ffffff';

  const goPrev = () => setIndex((prev) => (prev - 1 + banners.length) % banners.length);
  const goNext = () => setIndex((prev) => (prev + 1) % banners.length);

  return (
    <section className="mx-auto max-w-7xl px-4 pt-5">
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        style={{ background: theme.background }}
        className="relative overflow-hidden rounded-3xl text-white ring-1 ring-white/10 shadow-[0_24px_60px_-15px_rgba(2,6,23,0.45)] transition-[background] duration-700"
      >
        {/* Subtle Architectural Grid Texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0)',
            backgroundSize: '26px 26px',
          }}
        />

        {/* Ambient Studio Lighting Orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-28 -right-24 h-96 w-96 rounded-full blur-3xl transition-colors duration-700"
          style={{ background: theme.glowPrimary }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 left-1/4 h-80 w-80 rounded-full blur-3xl transition-colors duration-700"
          style={{ background: theme.glowSecondary }}
        />

        {/* Main Content Grid — stabilized min-height to eliminate vertical layout shift */}
        <div className="relative z-10 grid min-h-[430px] grid-cols-1 items-center gap-8 px-6 pt-8 pb-16 sm:px-10 sm:pt-10 sm:pb-16 lg:min-h-[440px] lg:grid-cols-12 lg:gap-10 lg:px-12 lg:py-12">
          {/* Editorial Left Column */}
          <div key={current.id} className="lg:col-span-7 space-y-5">
            {current.badgeText && (
              <span
                style={{
                  backgroundColor: theme.badgeBg,
                  borderColor: theme.badgeBorder,
                  color: theme.badgeText,
                }}
                className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-wider backdrop-blur-sm"
              >
                <span
                  className="h-1.5 w-1.5 rounded-full animate-pulse"
                  style={{ backgroundColor: theme.accentHex }}
                />
                {current.badgeText}
              </span>
            )}

            <h1 className="max-w-2xl text-2xl font-semibold tracking-tight leading-[1.14] text-white sm:text-4xl lg:text-[2.75rem]">
              {current.title}
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-[15px]">
              {current.subtitle}
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href={current.ctaLink}
                style={{
                  backgroundColor: theme.ctaBg,
                  boxShadow: theme.ctaShadow,
                  color: isLightCta ? '#09090b' : '#ffffff',
                }}
                className="group inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-medium transition hover:brightness-110 active:scale-[0.99]"
              >
                {current.ctaText}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.07] px-5 py-3.5 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/[0.14] hover:border-white/25"
              >
                Browse All Gadgets
              </Link>
            </div>

            {/* Real BNPL Partner Strip */}
            <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-white/10">
              <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                3× 0% Installments:
              </span>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex h-7 items-center rounded-lg bg-white px-2.5 shadow-sm ring-1 ring-black/5">
                  <KokoLogo className="h-3.5 w-auto" />
                </span>
                <span className="inline-flex h-7 items-center rounded-lg bg-white px-2.5 shadow-sm ring-1 ring-black/5">
                  <MintpayLogo variant="light" className="h-3.5 w-auto" />
                </span>
                <span className="inline-flex h-7 items-center rounded-lg bg-white px-2.5 shadow-sm ring-1 ring-black/5">
                  <PayzyLogo className="h-3.5 w-auto" />
                </span>
              </div>
            </div>
          </div>

          {/* Right Studio Showcase Frame */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md rounded-2xl bg-white/[0.06] p-2 ring-1 ring-white/15 backdrop-blur-md shadow-2xl">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-900">
                <img
                  src={current.imageUrl}
                  alt={current.title}
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
                {/* Soft Dark Vignette for Visual Integration */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent"
                />

                {/* Anchored Floating Trust Chip */}
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 rounded-xl border border-white/15 bg-slate-950/75 px-3.5 py-2.5 backdrop-blur-md">
                  <div className="flex items-center gap-2 min-w-0">
                    <Sparkles
                      className="h-4 w-4 shrink-0"
                      style={{ color: theme.accentHex }}
                    />
                    <div className="truncate">
                      <div className="text-[11px] font-medium text-white truncate">
                        100% Genuine Sealed Unit
                      </div>
                      <div className="text-[10px] text-slate-300 truncate">
                        Official Warranty • Same-Day Colombo
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md bg-white/10 px-2 py-1 text-[10px] font-medium text-white">
                    In Stock
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Navigation Bar: Slide Dots + Counter + Prev/Next */}
        {banners.length > 1 && (
          <div className="absolute inset-x-0 bottom-4 z-20 flex items-center justify-between px-6 sm:px-10 lg:px-12">
            {/* Clickable Pill Indicators */}
            <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
              {banners.map((b, i) => {
                const active = i === safeIndex;
                return (
                  <button
                    key={b.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Go to slide ${i + 1}: ${b.title}`}
                    onClick={() => setIndex(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      active ? 'w-8 bg-white' : 'w-2.5 bg-white/30 hover:bg-white/55'
                    }`}
                  />
                );
              })}
              <span className="ml-2 font-mono text-[11px] tabular-nums text-slate-400">
                {String(safeIndex + 1).padStart(2, '0')} / {String(banners.length).padStart(2, '0')}
              </span>
            </div>

            {/* Prev / Next Controls */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/25"
                aria-label="Previous Slide"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/25"
                aria-label="Next Slide"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4-Pillar Trust Strip */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow">
          <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-900">100% Genuine Gear</div>
            <div className="text-[11px] text-slate-500">Sealed global & brand units</div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow">
          <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-900">Same-Day Colombo</div>
            <div className="text-[11px] text-slate-500">1–3 days island-wide courier</div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow">
          <div className="rounded-xl bg-pink-50 p-2.5 text-pink-600">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-slate-900">3× 0% BNPL Split</div>
            <div className="text-[11px] text-slate-500">Koko, Mintpay & Payzy ready</div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow">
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
