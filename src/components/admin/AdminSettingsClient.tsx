'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { StoreSettingsRecord } from '@/lib/settings';
import {
  KokoLogo,
  MintpayLogo,
  PayzyLogo,
} from '@/components/shared/BrandLogos';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Globe,
  KeyRound,
  Save,
  ShieldCheck,
  Truck,
} from 'lucide-react';

interface GatewaySecretForm {
  appUrl: string;
  payhereMode: 'sandbox' | 'live';
  payhereMerchantId: string;
  payhereMerchantSecret: string;
  hasPayhereSecret: boolean;

  kokoMode: 'sandbox' | 'live';
  kokoMerchantId: string;
  kokoApiKey: string;
  kokoPublicKey: string;
  kokoPrivateKey: string;
  hasKokoApiKey: boolean;
  hasKokoKeys: boolean;

  mintpayMode: 'sandbox' | 'live';
  mintpayMerchantId: string;
  mintpayApiToken: string;
  hasMintpayToken: boolean;

  payzyMode: 'sandbox' | 'live';
  payzyShopId: string;
  payzySecretKey: string;
  hasPayzySecret: boolean;
}

export function AdminSettingsClient({ initialSettings }: { initialSettings: StoreSettingsRecord }) {
  const [form, setForm] = useState<StoreSettingsRecord>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  // Payment Gateway API Credentials state
  const [gw, setGw] = useState<GatewaySecretForm>({
    appUrl: 'https://web-production-b0b7f818.up.railway.app',
    payhereMode: 'sandbox',
    payhereMerchantId: '',
    payhereMerchantSecret: '',
    hasPayhereSecret: false,
    kokoMode: 'sandbox',
    kokoMerchantId: '',
    kokoApiKey: '',
    kokoPublicKey: '',
    kokoPrivateKey: '',
    hasKokoApiKey: false,
    hasKokoKeys: false,
    mintpayMode: 'sandbox',
    mintpayMerchantId: '',
    mintpayApiToken: '',
    hasMintpayToken: false,
    payzyMode: 'sandbox',
    payzyShopId: '',
    payzySecretKey: '',
    hasPayzySecret: false,
  });
  const [savingGw, setSavingGw] = useState(false);
  const [gwSavedToast, setGwSavedToast] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState('');

  useEffect(() => {
    fetch('/api/admin/payment-config')
      .then((r) => r.json())
      .then((d) => {
        if (d.config) {
          setGw((prev) => ({
            ...prev,
            appUrl: d.config.appUrl || prev.appUrl,
            payhereMode: d.config.payhereMode || 'sandbox',
            payhereMerchantId: d.config.payhereMerchantId || '',
            hasPayhereSecret: Boolean(d.config.hasPayhereSecret),
            kokoMode: d.config.kokoMode || 'sandbox',
            kokoMerchantId: d.config.kokoMerchantId || '',
            hasKokoApiKey: Boolean(d.config.hasKokoApiKey),
            hasKokoKeys: Boolean(d.config.hasKokoKeys),
            mintpayMode: d.config.mintpayMode || 'sandbox',
            mintpayMerchantId: d.config.mintpayMerchantId || '',
            hasMintpayToken: Boolean(d.config.hasMintpayToken),
            payzyMode: d.config.payzyMode || 'sandbox',
            payzyShopId: d.config.payzyShopId || '',
            hasPayzySecret: Boolean(d.config.hasPayzySecret),
          }));
        }
      })
      .catch(() => {});
  }, []);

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

  const handleSaveGateways = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGw(true);
    setGwSavedToast(false);
    try {
      const res = await fetch('/api/admin/payment-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          appUrl: gw.appUrl,
          payhereMode: gw.payhereMode,
          payhereMerchantId: gw.payhereMerchantId,
          payhereMerchantSecret: gw.payhereMerchantSecret,
          kokoMode: gw.kokoMode,
          kokoMerchantId: gw.kokoMerchantId,
          kokoApiKey: gw.kokoApiKey,
          kokoPublicKey: gw.kokoPublicKey,
          kokoPrivateKey: gw.kokoPrivateKey,
          mintpayMode: gw.mintpayMode,
          mintpayMerchantId: gw.mintpayMerchantId,
          mintpayApiToken: gw.mintpayApiToken,
          payzyMode: gw.payzyMode,
          payzyShopId: gw.payzyShopId,
          payzySecretKey: gw.payzySecretKey,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setGwSavedToast(true);
        setGw((prev) => ({
          ...prev,
          payhereMerchantSecret: '',
          kokoApiKey: '',
          kokoPrivateKey: '',
          kokoPublicKey: '',
          mintpayApiToken: '',
          payzySecretKey: '',
          hasPayhereSecret: prev.hasPayhereSecret || Boolean(prev.payhereMerchantSecret),
          hasKokoApiKey: prev.hasKokoApiKey || Boolean(prev.kokoApiKey),
          hasKokoKeys: prev.hasKokoKeys || Boolean(prev.kokoPrivateKey && prev.kokoPublicKey),
          hasMintpayToken: prev.hasMintpayToken || Boolean(prev.mintpayApiToken),
          hasPayzySecret: prev.hasPayzySecret || Boolean(prev.payzySecretKey),
        }));
      } else {
        alert(data.error || 'Could not save payment credentials');
      }
    } finally {
      setSavingGw(false);
    }
  };

  const copyWebhook = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(''), 2000);
  };

  const base = gw.appUrl.replace(/\/$/, '');

  return (
    <div className="max-w-5xl space-y-8">
      {/* Form 1: Shipping, COD & Bank Transfer */}
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
              Shipping Rates, COD &amp; Payment Gateways
            </h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Connect real Sri Lankan gateways (PayHere, Koko, Mintpay, Payzy) and manage delivery
              rules
            </p>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-600 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving...' : 'Save Delivery & Toggles'}
          </button>
        </div>

        {/* Cross-link to Site Data & Contact Tab */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/70 px-4 py-3 text-xs text-blue-950">
          <span className="inline-flex items-center gap-2 font-medium">
            <Globe className="h-4 w-4 text-blue-600" />
            Edit Store Name, Logo, Address, Phone Numbers, WhatsApp, or Admin Password
          </span>
          <Link
            href="/admin/site-content"
            className="rounded-lg bg-blue-600 px-3 py-1.5 font-semibold text-white hover:bg-blue-700"
          >
            Open Site Data &amp; Contact →
          </Link>
        </div>

        {savedToast && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Delivery fees and checkout payment toggles saved!
          </div>
        )}

        {/* Shipping & COD Rules */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
            <Truck className="h-4 w-4 text-emerald-600" /> Island-Wide Delivery &amp; COD Rules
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

        {/* Active Payment Toggles + Bank Details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4 text-xs">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-950">
            <CreditCard className="h-4 w-4 text-blue-600" /> Enabled Checkout Options &amp; Bank
            Account
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 font-medium text-slate-800">
              <span>Enable Koko 3× 0% BNPL</span>
              <input
                type="checkbox"
                checked={form.kokoEnabled}
                onChange={(e) => setForm({ ...form, kokoEnabled: e.target.checked })}
                className="h-4 w-4 accent-pink-600"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 font-medium text-slate-800">
              <span>Enable Mintpay 3× 0% BNPL</span>
              <input
                type="checkbox"
                checked={form.mintpayEnabled}
                onChange={(e) => setForm({ ...form, mintpayEnabled: e.target.checked })}
                className="h-4 w-4 accent-emerald-600"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 font-medium text-slate-800">
              <span>Enable Payzy BNPL</span>
              <input
                type="checkbox"
                checked={form.payzyEnabled}
                onChange={(e) => setForm({ ...form, payzyEnabled: e.target.checked })}
                className="h-4 w-4 accent-indigo-600"
              />
            </label>
            <label className="flex items-center justify-between rounded-xl border border-slate-200 p-3.5 font-medium text-slate-800">
              <span>Enable Cash on Delivery (COD)</span>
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

      {/* Form 2: Real Sri Lankan Payment Gateway API Credentials & Webhooks */}
      <form
        onSubmit={handleSaveGateways}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6 text-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2 text-base font-semibold text-slate-950">
              <KeyRound className="h-4 w-4 text-blue-600" /> Real Payment Gateway API Keys &amp;
              Webhooks
            </div>
            <p className="mt-0.5 text-slate-500">
              Enter your Sandbox or Live merchant keys below. Until keys are saved, checkout runs
              our built-in Sandbox Simulator so you can test payments safely.
            </p>
          </div>

          <button
            type="submit"
            disabled={savingGw}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4" />
            {savingGw ? 'Saving Keys...' : 'Save Gateway Credentials'}
          </button>
        </div>

        {gwSavedToast && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            Gateway API credentials saved securely on the server!
          </div>
        )}

        {/* Base Public URL */}
        <div>
          <label className="font-medium text-slate-700">
            Live Store Base URL (Used for Return &amp; Webhook Callbacks)
          </label>
          <input
            type="url"
            required
            value={gw.appUrl}
            onChange={(e) => setGw({ ...gw, appUrl: e.target.value })}
            placeholder="https://web-production-b0b7f818.up.railway.app"
            className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-xs"
          />
        </div>

        {/* 1. PayHere Card & Local Wallets */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-slate-950">
                PayHere (Visa / MasterCard / FriMi / Genie / LankaQR)
              </span>
              {gw.payhereMerchantId && gw.hasPayhereSecret ? (
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                  CONNECTED ({gw.payhereMode.toUpperCase()})
                </span>
              ) : (
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                  SIMULATOR MODE
                </span>
              )}
            </div>
            <select
              value={gw.payhereMode}
              onChange={(e) =>
                setGw({ ...gw, payhereMode: e.target.value as 'sandbox' | 'live' })
              }
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold"
            >
              <option value="sandbox">Sandbox (sandbox.payhere.lk)</option>
              <option value="live">Live Production (payhere.lk)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="font-medium text-slate-700">PayHere Merchant ID</label>
              <input
                type="text"
                value={gw.payhereMerchantId}
                onChange={(e) => setGw({ ...gw, payhereMerchantId: e.target.value })}
                placeholder="e.g. 1228491"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="font-medium text-slate-700">
                Merchant Secret {gw.hasPayhereSecret ? '(Saved — leave blank to keep)' : ''}
              </label>
              <input
                type="password"
                value={gw.payhereMerchantSecret}
                onChange={(e) => setGw({ ...gw, payhereMerchantSecret: e.target.value })}
                placeholder={gw.hasPayhereSecret ? '••••••••••••••••' : 'Paste PayHere Merchant Secret'}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
            <span className="truncate font-mono text-[11px] text-slate-600">
              Notify URL: {base}/api/payments/payhere/notify
            </span>
            <button
              type="button"
              onClick={() => copyWebhook(`${base}/api/payments/payhere/notify`)}
              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200 shrink-0"
            >
              {copiedUrl === `${base}/api/payments/payhere/notify` ? (
                <Check className="h-3 w-3 text-emerald-600" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              Copy
            </button>
          </div>
        </div>

        {/* 2. Koko Pay BNPL */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <KokoLogo className="h-4 w-auto" />
              <span className="font-semibold text-sm text-slate-950">Koko 3× BNPL API</span>
              {gw.kokoMerchantId && gw.hasKokoApiKey ? (
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                  CONNECTED ({gw.kokoMode.toUpperCase()})
                </span>
              ) : (
                <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                  SIMULATOR MODE
                </span>
              )}
            </div>
            <select
              value={gw.kokoMode}
              onChange={(e) => setGw({ ...gw, kokoMode: e.target.value as 'sandbox' | 'live' })}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-semibold"
            >
              <option value="sandbox">Sandbox (qaapi.paykoko.com)</option>
              <option value="live">Live Production (prodapi.paykoko.com)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="font-medium text-slate-700">Koko Merchant ID</label>
              <input
                type="text"
                value={gw.kokoMerchantId}
                onChange={(e) => setGw({ ...gw, kokoMerchantId: e.target.value })}
                placeholder="Issued by Koko Merchant Portal"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="font-medium text-slate-700">
                Koko API Key {gw.hasKokoApiKey ? '(Saved)' : ''}
              </label>
              <input
                type="password"
                value={gw.kokoApiKey}
                onChange={(e) => setGw({ ...gw, kokoApiKey: e.target.value })}
                placeholder={gw.hasKokoApiKey ? '••••••••••••••••' : 'Paste Koko API Key'}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="font-medium text-slate-700">
                Merchant Private Key PEM {gw.hasKokoKeys ? '(Saved)' : '(Optional for RSA Form)'}
              </label>
              <textarea
                rows={2}
                value={gw.kokoPrivateKey}
                onChange={(e) => setGw({ ...gw, kokoPrivateKey: e.target.value })}
                placeholder="-----BEGIN PRIVATE KEY-----"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="font-medium text-slate-700">
                Koko Public Key PEM {gw.hasKokoKeys ? '(Saved)' : '(For Callback Verification)'}
              </label>
              <textarea
                rows={2}
                value={gw.kokoPublicKey}
                onChange={(e) => setGw({ ...gw, kokoPublicKey: e.target.value })}
                placeholder="-----BEGIN PUBLIC KEY-----"
                className="mt-1 w-full rounded-xl border border-slate-200 bg-white p-2 font-mono text-[11px]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
            <span className="truncate font-mono text-[11px] text-slate-600">
              Callback URL: {base}/api/payments/bnpl/notify?provider=koko
            </span>
            <button
              type="button"
              onClick={() => copyWebhook(`${base}/api/payments/bnpl/notify?provider=koko`)}
              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-200 shrink-0"
            >
              {copiedUrl === `${base}/api/payments/bnpl/notify?provider=koko` ? (
                <Check className="h-3 w-3 text-emerald-600" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
              Copy
            </button>
          </div>
        </div>

        {/* 3. Mintpay & Payzy Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Mintpay */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MintpayLogo variant="light" className="h-4 w-auto" />
                {gw.mintpayMerchantId && gw.hasMintpayToken ? (
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                    CONNECTED
                  </span>
                ) : (
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                    SIMULATOR
                  </span>
                )}
              </div>
              <select
                value={gw.mintpayMode}
                onChange={(e) =>
                  setGw({ ...gw, mintpayMode: e.target.value as 'sandbox' | 'live' })
                }
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold"
              >
                <option value="sandbox">Sandbox</option>
                <option value="live">Live</option>
              </select>
            </div>

            <input
              type="text"
              value={gw.mintpayMerchantId}
              onChange={(e) => setGw({ ...gw, mintpayMerchantId: e.target.value })}
              placeholder="Mintpay Merchant ID"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono"
            />
            <input
              type="password"
              value={gw.mintpayApiToken}
              onChange={(e) => setGw({ ...gw, mintpayApiToken: e.target.value })}
              placeholder={
                gw.hasMintpayToken ? 'API Token Saved (leave blank to keep)' : 'Mintpay API Token'
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono"
            />
            <div className="truncate font-mono text-[10px] text-slate-500">
              Webhook: {base}/api/payments/bnpl/notify?provider=mintpay
            </div>
          </div>

          {/* Payzy */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <PayzyLogo className="h-4 w-auto" />
                {gw.payzyShopId && gw.hasPayzySecret ? (
                  <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                    CONNECTED
                  </span>
                ) : (
                  <span className="rounded-md bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                    SIMULATOR
                  </span>
                )}
              </div>
              <select
                value={gw.payzyMode}
                onChange={(e) =>
                  setGw({ ...gw, payzyMode: e.target.value as 'sandbox' | 'live' })
                }
                className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold"
              >
                <option value="sandbox">Sandbox</option>
                <option value="live">Live</option>
              </select>
            </div>

            <input
              type="text"
              value={gw.payzyShopId}
              onChange={(e) => setGw({ ...gw, payzyShopId: e.target.value })}
              placeholder="Payzy Shop ID"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono"
            />
            <input
              type="password"
              value={gw.payzySecretKey}
              onChange={(e) => setGw({ ...gw, payzySecretKey: e.target.value })}
              placeholder={
                gw.hasPayzySecret ? 'Secret Key Saved (leave blank to keep)' : 'Payzy Secret Key'
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono"
            />
            <div className="truncate font-mono text-[10px] text-slate-500">
              Webhook: {base}/api/payments/bnpl/notify?provider=payzy
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
