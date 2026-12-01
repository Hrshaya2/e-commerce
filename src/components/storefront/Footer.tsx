'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DEFAULT_STORE_SETTINGS, StoreSettingsRecord } from '@/lib/settings';
import {
  FacebookIcon,
  InstagramIcon,
  KokoLogo,
  MastercardLogo,
  MintpayLogo,
  PayHereBanner,
  PayzyLogo,
  TikTokIcon,
  VisaLogo,
  WhatsAppLogo,
} from '@/components/shared/BrandLogos';
import { Clock, Cpu, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';

export function Footer({ siteData = DEFAULT_STORE_SETTINGS }: { siteData?: StoreSettingsRecord }) {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  const cleanWa = (siteData.whatsapp || '94771234567').replace(/\D/g, '');
  const waHref = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    siteData.whatsappGreeting || 'Hi! I need help choosing a gadget.'
  )}`;

  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Dynamic Contact Column */}
          <div>
            <div className="flex items-center gap-2.5">
              {siteData.logoUrl ? (
                <img
                  src={siteData.logoUrl}
                  alt={siteData.storeName}
                  className="h-8 w-auto max-w-[140px] rounded bg-white/95 px-1.5 py-0.5 object-contain"
                />
              ) : (
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                  <Cpu className="h-4 w-4" />
                </div>
              )}
              <span className="text-lg font-semibold tracking-tight text-white">
                {siteData.storeName}
              </span>
            </div>

            {siteData.footerBio && (
              <p className="mt-3 text-xs leading-relaxed text-slate-400">{siteData.footerBio}</p>
            )}

            <div className="mt-4 space-y-2.5 text-xs text-slate-400">
              {siteData.address && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                  {siteData.googleMapsUrl ? (
                    <a
                      href={siteData.googleMapsUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-white transition"
                    >
                      {siteData.address}
                    </a>
                  ) : (
                    <span>{siteData.address}</span>
                  )}
                </div>
              )}

              {siteData.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-slate-300 shrink-0" />
                  <a
                    href={`tel:${siteData.phone.replace(/\s+/g, '')}`}
                    className="hover:text-white transition"
                  >
                    {siteData.phone}
                  </a>
                  {siteData.secondaryPhone && (
                    <>
                      <span>·</span>
                      <a
                        href={`tel:${siteData.secondaryPhone.replace(/\s+/g, '')}`}
                        className="hover:text-white transition"
                      >
                        {siteData.secondaryPhone}
                      </a>
                    </>
                  )}
                </div>
              )}

              {siteData.openingHours && (
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                  <span>{siteData.openingHours}</span>
                </div>
              )}

              {siteData.whatsapp && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-emerald-400 hover:text-emerald-300 transition"
                >
                  <WhatsAppLogo className="h-4 w-4 text-[#25D366] shrink-0" />
                  WhatsApp Support: +{cleanWa}
                </a>
              )}

              {siteData.email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-indigo-400 shrink-0" />
                  <a href={`mailto:${siteData.email}`} className="hover:text-white transition">
                    {siteData.email}
                  </a>
                </div>
              )}
            </div>

            {/* Social Media Icon Buttons: Facebook, Instagram & TikTok */}
            <div className="mt-5">
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500 mb-2.5">
                Follow Us
              </div>
              <div className="flex items-center gap-2.5">
                <a
                  href={siteData.facebookUrl || 'https://facebook.com'}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  title="Follow us on Facebook"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-[#1877F2] hover:bg-[#1877F2] hover:text-white"
                >
                  <FacebookIcon className="h-4 w-4" />
                </a>

                <a
                  href={siteData.instagramUrl || 'https://instagram.com'}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  title="Follow us on Instagram"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-[#E4405F] hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:text-white"
                >
                  <InstagramIcon className="h-4 w-4" />
                </a>

                <a
                  href={siteData.tiktokUrl || 'https://tiktok.com'}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="TikTok"
                  title="Follow us on TikTok"
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-slate-500 hover:bg-white hover:text-slate-950"
                >
                  <TikTokIcon className="h-4 w-4" />
                </a>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-medium uppercase tracking-wider text-white">
              Top Categories
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li>
                <Link href="/shop?category=smartwatches" className="hover:text-white transition">
                  Smartwatches & Fitness Bands
                </Link>
              </li>
              <li>
                <Link href="/shop?category=earbuds-audio" className="hover:text-white transition">
                  Wireless Earbuds & ANC Headphones
                </Link>
              </li>
              <li>
                <Link href="/shop?category=speakers" className="hover:text-white transition">
                  Portable Bluetooth Speakers
                </Link>
              </li>
              <li>
                <Link href="/shop?category=power-chargers" className="hover:text-white transition">
                  100W Power Banks & GaN Chargers
                </Link>
              </li>
              <li>
                <Link
                  href="/shop?category=smart-home-routers"
                  className="hover:text-white transition"
                >
                  4K Google TV & Wi-Fi 6 Routers
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="text-xs font-medium uppercase tracking-wider text-white">
              Customer Self-Service
            </h4>
            <ul className="mt-3 space-y-2 text-xs text-slate-400">
              <li>
                <Link href="/track-order" className="hover:text-white transition">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link href="/warranty" className="hover:text-white transition">
                  Digital Warranty & RMA Portal
                </Link>
              </li>
              <li>
                <Link href="/compare" className="hover:text-white transition">
                  Side-by-Side Gadget Spec Compare
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-white transition">
                  Saved Wishlist
                </Link>
              </li>
            </ul>
          </div>

          {/* Official Payment & BNPL Partner Logos */}
          <div>
            <h4 className="text-xs font-medium uppercase tracking-wider text-white">
              Official Payment & BNPL Partners
            </h4>
            <p className="mt-3 text-xs text-slate-400">
              Split any gadget into 3 interest-free monthly payments or pay securely online & on
              delivery.
            </p>

            {/* Real BNPL & Card Brand Badges */}
            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              <div className="flex h-8 items-center rounded-md bg-white px-2.5 shadow-sm">
                <KokoLogo className="h-4 w-auto" />
              </div>
              <div className="flex h-8 items-center rounded-md bg-white px-2.5 shadow-sm">
                <MintpayLogo variant="light" className="h-4 w-auto" />
              </div>
              <div className="flex h-8 items-center rounded-md bg-white px-2.5 shadow-sm">
                <PayzyLogo className="h-4 w-auto" />
              </div>
              <VisaLogo className="h-7 w-auto shadow-sm rounded" />
              <MastercardLogo className="h-7 w-auto shadow-sm rounded" />
            </div>

            {/* Official PayHere Sri Lanka Gateway Strip */}
            <div className="mt-3 rounded-lg bg-white p-2 shadow-sm inline-block">
              <PayHereBanner className="h-9 w-auto" />
            </div>

            <div className="mt-3.5 flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/80 p-3 text-xs text-slate-300">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>SSL Encrypted Checkout & Verified Original Serial Numbers</span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Compliance Policies */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {siteData.copyrightText}
          </p>
          <div className="flex flex-wrap items-center gap-3 text-slate-400">
            <Link href="/privacy-policy" className="hover:text-white transition">
              Privacy Policy
            </Link>
            <span>·</span>
            <Link href="/terms" className="hover:text-white transition">
              Terms &amp; Conditions
            </Link>
            <span>·</span>
            <Link href="/refund-policy" className="hover:text-white transition">
              Refund &amp; Warranty Policy
            </Link>
          </div>
        </div>
      </div>

      {/* Floating Official WhatsApp Button */}
      {siteData.showFloatingWhatsapp && (
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-emerald-950/25 transition hover:bg-[#20bd5a] active:scale-[0.98]"
        >
          <WhatsAppLogo className="h-5 w-5" />
          <span className="hidden sm:inline">WhatsApp Us</span>
        </a>
      )}
    </footer>
  );
}
