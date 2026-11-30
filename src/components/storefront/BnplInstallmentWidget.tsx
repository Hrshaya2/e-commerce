'use client';

import React, { useState } from 'react';
import { BNPL_PROVIDERS, BnplProviderId, calculateInstallments } from '@/lib/bnpl';
import { formatLKR } from '@/lib/format';
import { KokoLogo, MintpayLogo, PayzyLogo } from '@/components/shared/BrandLogos';
import { CheckCircle2, Info, ShieldCheck, X } from 'lucide-react';

export function BnplInlineBadge({ amount }: { amount: number }) {
  const perMonth = Math.ceil(amount / 3);
  return (
    <div className="mt-2 flex items-center justify-between gap-1.5 rounded-lg border border-slate-200/80 bg-slate-50/80 px-2.5 py-1.5 text-[11px] text-slate-600 tabular-nums">
      <span>
        3 × <strong className="font-semibold text-slate-900">{formatLKR(perMonth)}</strong>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <KokoLogo className="h-3.5 w-auto" />
        <span className="text-slate-300">|</span>
        <MintpayLogo variant="light" className="h-3 w-auto" />
      </span>
    </div>
  );
}

export function BnplInstallmentWidget({ amount }: { amount: number }) {
  const [selectedProvider, setSelectedProvider] = useState<BnplProviderId>('KOKO');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const slices = calculateInstallments(amount, 3);
  const firstInstallment = slices[0].amount;
  const activeInfo = BNPL_PROVIDERS[selectedProvider];

  return (
    <>
      <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm text-slate-700 tabular-nums">
            Or pay{' '}
            <span className="font-semibold text-slate-950">
              3 × {formatLKR(firstInstallment)}
            </span>{' '}
            <span className="inline-block rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
              0% Interest
            </span>
          </div>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
          >
            <Info className="h-3.5 w-3.5" />
            How BNPL works
          </button>
        </div>

        {/* Real Provider Logo Selector Buttons */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedProvider('KOKO')}
            className={`flex h-9 items-center gap-2 rounded-lg border bg-white px-3 transition ${
              selectedProvider === 'KOKO'
                ? 'border-slate-900 ring-1 ring-slate-900 shadow-sm'
                : 'border-slate-200 opacity-75 hover:opacity-100'
            }`}
          >
            <KokoLogo className="h-4 w-auto" />
          </button>

          <button
            type="button"
            onClick={() => setSelectedProvider('MINTPAY')}
            className={`flex h-9 items-center gap-2 rounded-lg border bg-white px-3 transition ${
              selectedProvider === 'MINTPAY'
                ? 'border-slate-900 ring-1 ring-slate-900 shadow-sm'
                : 'border-slate-200 opacity-75 hover:opacity-100'
            }`}
          >
            <MintpayLogo variant="light" className="h-4 w-auto" />
          </button>

          <button
            type="button"
            onClick={() => setSelectedProvider('PAYZY')}
            className={`flex h-9 items-center gap-2 rounded-lg border bg-white px-3 transition ${
              selectedProvider === 'PAYZY'
                ? 'border-slate-900 ring-1 ring-slate-900 shadow-sm'
                : 'border-slate-200 opacity-75 hover:opacity-100'
            }`}
          >
            <PayzyLogo className="h-4 w-auto" />
          </button>
        </div>

        {/* Mini 3-part timeline */}
        <div className="mt-3 grid grid-cols-3 gap-2 tabular-nums">
          {slices.map((slice) => (
            <div
              key={slice.step}
              className="rounded-lg border border-slate-200/80 bg-white p-2.5 text-center"
            >
              <div className="text-[11px] font-medium text-slate-500">{slice.label}</div>
              <div className="mt-0.5 text-xs sm:text-sm font-semibold text-slate-900">
                {formatLKR(slice.amount)}
              </div>
              <div className="mt-0.5 text-[10px] text-slate-500">{slice.dueLabel}</div>
            </div>
          ))}
        </div>
        <p className="mt-2.5 text-[11px] text-slate-500">
          {activeInfo.name}: {activeInfo.tagline}. Sri Lankan Debit & Credit cards accepted.
        </p>
      </div>

      {/* Detailed Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-blue-600">
              <ShieldCheck className="h-4 w-4" />
              Official Buy Now, Pay Later Partners
            </div>

            <div className="mt-3 flex items-center gap-3">
              <div className="rounded-lg border border-slate-200 px-2.5 py-1.5">
                <KokoLogo className="h-4 w-auto" />
              </div>
              <div className="rounded-lg border border-slate-200 px-2.5 py-1.5">
                <MintpayLogo variant="light" className="h-4 w-auto" />
              </div>
              <div className="rounded-lg border border-slate-200 px-2.5 py-1.5">
                <PayzyLogo className="h-4 w-auto" />
              </div>
            </div>

            <h3 className="mt-3 text-lg font-semibold tracking-tight text-slate-900 tabular-nums">
              Split into 3 × {formatLKR(firstInstallment)} Interest-Free
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Select Koko, Mintpay, or Payzy at checkout. Your gadget ships immediately after your
              first 1/3 payment.
            </p>

            <div className="mt-4 space-y-2 tabular-nums">
              {slices.map((s) => (
                <div
                  key={s.step}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-900">{s.label}</div>
                    <div className="text-[11px] text-slate-500">{s.dueLabel}</div>
                  </div>
                  <div className="text-sm font-semibold text-slate-900">{formatLKR(s.amount)}</div>
                </div>
              ))}
            </div>

            <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                Works with Sri Lankan Visa & MasterCard Debit or Credit cards.
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                0% interest and zero hidden charges when paid on schedule.
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                Instant approval & immediate dispatch from our Mount Lavinia hub.
              </li>
            </ul>

            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="mt-5 w-full rounded-xl bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </>
  );
}
