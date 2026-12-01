import React from 'react';
import { getStoreSettings } from '@/lib/settings';
import { FileText } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function TermsPage() {
  const site = await getStoreSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-blue-600">
          <FileText className="h-4 w-4" /> Store Policies
        </div>
        <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
          Terms &amp; Conditions
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          {site.storeName} · {site.address}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5 text-sm leading-relaxed text-slate-700">
        <section>
          <h2 className="text-base font-semibold text-slate-950">
            1. Product Authenticity &amp; Pricing
          </h2>
          <p className="mt-2">
            All prices displayed on <strong>{site.storeName}</strong> are listed in Sri Lankan
            Rupees (LKR). Every electronic device and accessory is brand new and 100% genuine.
            Promotional flash-deal prices apply strictly while allocated stock lasts.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-950">
            2. Payments &amp; BNPL Installments
          </h2>
          <p className="mt-2">
            We accept Visa, MasterCard, LankaQR, FriMi, Genie via <strong>PayHere</strong>, 3-month
            interest-free installments via <strong>Koko</strong>, <strong>Mintpay</strong>, and{' '}
            <strong>Payzy</strong>, Direct Bank Transfer, and Cash on Delivery (COD). Installment
            approval and subsequent billing schedules are governed by the respective BNPL provider’s
            terms.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-950">
            3. Island-Wide Delivery &amp; Dispatch
          </h2>
          <p className="mt-2">
            Orders within Colombo and suburbs placed before 2:00 PM qualify for Same-Day Express
            delivery. Outstation island-wide orders are delivered within 1–3 working days via
            tracked courier. Delivery charges are clearly displayed at checkout prior to payment.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-950">4. Order Cancellations</h2>
          <p className="mt-2">
            Orders may be cancelled prior to courier dispatch by contacting us on{' '}
            <strong>{site.phone}</strong> or <strong>{site.email}</strong> with your Order ID.
          </p>
        </section>
      </div>
    </div>
  );
}
