'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { StoreSettingsRecord } from '@/lib/settings';
import { Building2, CheckCircle2, CreditCard, Globe, Save, Truck } from 'lucide-react';

export function AdminSettingsClient({ initialSettings }: { initialSettings: StoreSettingsRecord }) {
  const [form, setForm] = useState<StoreSettingsRecord>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedToast(false);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.settings) {
        setForm(data.settings);
        setSavedToast(true);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Shipping Rates, COD & Payment Gateways
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Configure delivery thresholds, COD surcharges, bank account details & BNPL gateways
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow hover:bg-blue-700 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Checkout Rules'}
        </button>
      </div>

      {/* Cross-link to Site Data & Contact Tab */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-950">
        <span className="inline-flex items-center gap-2 font-medium">
          <Globe className="h-4 w-4 text-blue-600" />
          Looking to edit Store Name, Logo, Address, Phone Numbers, WhatsApp, or Admin Password?
        </span>
        <Link
          href="/admin/site-content"
          className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700"
        >
          Open Site Data & Contact →
        </Link>
      </div>

      {savedToast && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Checkout & shipping configuration saved!
        </div>
      )}

      {/* Shipping & COD Rules */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-xs">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
          <Truck className="h-4 w-4 text-emerald-600" /> Island-Wide Delivery & COD Rules
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <label className="font-medium text-slate-700">Free Shipping Over (LKR)</label>
            <input
              type="number"
              value={form.freeShippingThreshold}
              onChange={(e) =>
                setForm({ ...form, freeShippingThreshold: Number(e.target.value) })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-medium"
            />
          </div>
          <div>
            <label className="font-medium text-slate-700">Colombo Rate (LKR)</label>
            <input
              type="number"
              value={form.colomboShippingFee}
              onChange={(e) => setForm({ ...form, colomboShippingFee: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-medium"
            />
          </div>
          <div>
            <label className="font-medium text-slate-700">Outstation Rate (LKR)</label>
            <input
              type="number"
              value={form.outstationShippingFee}
              onChange={(e) =>
                setForm({ ...form, outstationShippingFee: Number(e.target.value) })
              }
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-medium"
            />
          </div>
          <div>
            <label className="font-medium text-slate-700">COD Surcharge (LKR)</label>
            <input
              type="number"
              value={form.codFee}
              onChange={(e) => setForm({ ...form, codFee: Number(e.target.value) })}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-medium"
            />
          </div>
        </div>
      </div>

      {/* BNPL & Payment Channels */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-xs">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
          <CreditCard className="h-4 w-4 text-pink-600" /> BNPL & Payment Gateways Enabled at
          Checkout
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 font-medium text-slate-800">
            <span>Koko 3x 0% BNPL Gateway</span>
            <input
              type="checkbox"
              checked={form.kokoEnabled}
              onChange={(e) => setForm({ ...form, kokoEnabled: e.target.checked })}
              className="h-4 w-4 accent-pink-600"
            />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 font-medium text-slate-800">
            <span>Mintpay 3x 0% BNPL Gateway</span>
            <input
              type="checkbox"
              checked={form.mintpayEnabled}
              onChange={(e) => setForm({ ...form, mintpayEnabled: e.target.checked })}
              className="h-4 w-4 accent-emerald-600"
            />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 font-medium text-slate-800">
            <span>Payzy BNPL Gateway</span>
            <input
              type="checkbox"
              checked={form.payzyEnabled}
              onChange={(e) => setForm({ ...form, payzyEnabled: e.target.checked })}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>
          <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 font-medium text-slate-800">
            <span>Cash on Delivery (COD)</span>
            <input
              type="checkbox"
              checked={form.codEnabled}
              onChange={(e) => setForm({ ...form, codEnabled: e.target.checked })}
              className="h-4 w-4 accent-amber-600"
            />
          </label>
        </div>

        <div className="pt-2">
          <label className="flex items-center gap-1.5 font-medium text-slate-700 mb-1">
            <Building2 className="h-3.5 w-3.5 text-indigo-600" />
            Direct Bank Transfer Account Details (Displayed at Checkout)
          </label>
          <textarea
            rows={2}
            value={form.bankDetails}
            onChange={(e) => setForm({ ...form, bankDetails: e.target.value })}
            className="w-full rounded-xl border border-slate-200 p-3"
          />
        </div>
      </div>
    </form>
  );
}
