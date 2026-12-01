import React from 'react';
import { getStoreSettings } from '@/lib/settings';
import { ShieldCheck } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function PrivacyPolicyPage() {
  const site = await getStoreSettings();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-blue-600">
          <ShieldCheck className="h-4 w-4" /> Legal & Data Protection
        </div>
        <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
          Privacy Policy
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Effective Date: {new Date().getFullYear()} · {site.storeName}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-5 text-sm leading-relaxed text-slate-700">
        <section>
          <h2 className="text-base font-semibold text-slate-950">1. Information We Collect</h2>
          <p className="mt-2">
            When you place an order, join a restock waitlist, or submit a warranty claim on{' '}
            <strong>{site.storeName}</strong>, we collect only the details required to fulfill your
            purchase and after-sales support: your full name, delivery address, district/city,
            contact phone number, email address, and order items.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-950">
            2. Payment Security & Card Details
          </h2>
          <p className="mt-2">
            We <strong>never</strong> store your credit card, debit card, CVV, or bank login
            credentials on our servers. All online card and installment payments are processed
            exclusively through PCI-DSS compliant Sri Lankan payment gateways including{' '}
            <strong>PayHere</strong>, <strong>Koko</strong>, <strong>Mintpay</strong>, and{' '}
            <strong>Payzy</strong> over 256-bit SSL encryption.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-950">
            3. How We Use Your Information
          </h2>
          <ul className="mt-2 list-disc pl-5 space-y-1.5">
            <li>Process orders, verify payments, and coordinate island-wide courier delivery.</li>
            <li>Send order confirmation, courier waybill tracking, and warranty claim updates.</li>
            <li>Prevent fraudulent transactions and verify product serial numbers for warranty.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-950">4. Third-Party Sharing</h2>
          <p className="mt-2">
            We share only necessary shipping information (name, address, phone number) with our
            authorized Sri Lankan courier partners (such as Prompt Xpress, Domex, or Certis Lanka)
            to deliver your package. We never sell or rent customer data to third parties.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-slate-950">5. Contact Us</h2>
          <p className="mt-2">
            For any privacy or data-deletion requests, contact <strong>{site.storeName}</strong> at{' '}
            <strong>{site.email}</strong>, call <strong>{site.phone}</strong>, or visit{' '}
            <strong>{site.address}</strong>.
          </p>
        </section>
      </div>
    </div>
  );
}
