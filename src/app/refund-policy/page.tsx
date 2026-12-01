import React from 'react';
import Link from 'next/link';
import { getStoreSettings } from '@/lib/settings';
import { RefreshCw } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function RefundPolicyPage() {
  const site = await getStoreSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-emerald-600">
          <RefreshCw className="h-4 w-4" /> Buyer Protection
        </div>
        <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
          Refund, Return &amp; Warranty Policy
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          {site.storeName} · {site.phone}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5 text-sm leading-relaxed text-slate-700">
        <section>
          <h2 className="text-base font-semibold text-slate-950">
            1. Damaged, Incorrect, or Dead-on-Arrival (DOA) Items
          </h2>
          <p className="mt-2">
            If your product arrives damaged, defective, or incorrect, please notify us within{' '}
            <strong>48 hours of delivery</strong> via our online{' '}
            <Link href="/warranty" className="text-blue-600 font-medium hover:underline">
              Digital Warranty &amp; RMA Portal
            </Link>{' '}
            or WhatsApp ({site.phone}) with your Order ID and unboxing photos/video. We prioritize
            immediate 1-to-1 replacement at no extra delivery cost.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-950">2. Hardware Warranty Coverage</h2>
          <p className="mt-2">
            Every product carries the exact warranty duration stated on its product page and order
            invoice (typically 6, 12, 18, or 24 months). Warranty covers manufacturing hardware
            defects and excludes physical impact damage, water ingress beyond IP rating, or
            unauthorized repairs. Original box and serial number must be preserved.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-950">3. Refund Processing Timeline</h2>
          <p className="mt-2">
            Where a replacement unit is unavailable and a refund is approved:
          </p>
          <ul className="mt-2 list-disc pl-5 space-y-1.5">
            <li>
              <strong>PayHere Card / Wallet Payments:</strong> Refunded back to the original card or
              account within <strong>5–10 working days</strong> depending on the issuing bank.
            </li>
            <li>
              <strong>Koko / Mintpay / Payzy (BNPL):</strong> Approved cancellations or refunds are
              reversed through the BNPL provider within <strong>5–7 working days</strong>.
            </li>
            <li>
              <strong>Bank Transfer / COD Orders:</strong> Refunded via direct Sri Lankan bank
              transfer within <strong>2–3 working days</strong> after item inspection.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-950">4. Service Center Address</h2>
          <p className="mt-2">
            <strong>{site.storeName}</strong> · {site.address} ({site.openingHours}) · Email:{' '}
            <strong>{site.email}</strong>.
          </p>
        </section>
      </div>
    </div>
  );
}
