'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useShopStore } from '@/store/useShopStore';
import { formatLKR } from '@/lib/format';
import {
  calculateShippingFee,
  COD_SURCHARGE,
  SRI_LANKA_DISTRICTS,
} from '@/lib/sri-lanka';
import { BNPL_PROVIDERS, BnplProviderId, calculateInstallments } from '@/lib/bnpl';
import {
  KokoLogo,
  MastercardLogo,
  MintpayLogo,
  PayzyLogo,
  VisaLogo,
} from '@/components/shared/BrandLogos';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Truck,
  Wallet,
} from 'lucide-react';

type PaymentChoice = 'KOKO' | 'MINTPAY' | 'PAYZY' | 'CARD' | 'BANK_TRANSFER' | 'COD';

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, clearCart } = useShopStore();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [district, setDistrict] = useState('Colombo');
  const [city, setCity] = useState('Mount Lavinia');
  const [addressLine, setAddressLine] = useState('');
  const [notes, setNotes] = useState('');

  const [paymentMethod, setPaymentMethod] = useState<PaymentChoice>('KOKO');
  const [bankSlipNote, setBankSlipNote] = useState('');

  // Coupon state
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    description?: string;
  } | null>(null);
  const [couponError, setCouponError] = useState('');
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  // BNPL Sandbox Modal & Submit state
  const [bnplModalOpen, setBnplModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Dynamic Store Settings from /admin/settings
  const [liveBankDetails, setLiveBankDetails] = useState(
    'Commercial Bank — 1000-4928-9912 (ElectroDealz Pvt Ltd — Mount Lavinia Branch)'
  );
  const [liveCodFee, setLiveCodFee] = useState(COD_SURCHARGE);
  const [enabledGateways, setEnabledGateways] = useState({
    KOKO: true,
    MINTPAY: true,
    PAYZY: true,
    COD: true,
  });

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          if (d.settings.bankDetails) setLiveBankDetails(d.settings.bankDetails);
          if (typeof d.settings.codFee === 'number') setLiveCodFee(d.settings.codFee);
          setEnabledGateways({
            KOKO: Boolean(d.settings.kokoEnabled),
            MINTPAY: Boolean(d.settings.mintpayEnabled),
            PAYZY: Boolean(d.settings.payzyEnabled),
            COD: Boolean(d.settings.codEnabled),
          });
        }
      })
      .catch(() => {});
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discountAmount = appliedCoupon?.discountAmount || 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingInfo = calculateShippingFee(district, discountedSubtotal);
  const codFee = paymentMethod === 'COD' ? liveCodFee : 0;
  const grandTotal = discountedSubtotal + shippingInfo.fee + codFee;

  const isBnplSelected = ['KOKO', 'MINTPAY', 'PAYZY'].includes(paymentMethod);
  const installments = calculateInstallments(grandTotal, 3);
  const activeDistrictRule =
    SRI_LANKA_DISTRICTS.find((d) => d.district === district) || SRI_LANKA_DISTRICTS[0];

  const handleDistrictChange = (nextDistrict: string) => {
    setDistrict(nextDistrict);
    const found = SRI_LANKA_DISTRICTS.find((d) => d.district === nextDistrict);
    if (found && found.popularCities.length > 0) {
      setCity(found.popularCities[0]);
    }
  };

  const handleApplyCoupon = async () => {
    setCouponError('');
    if (!couponInput.trim()) return;
    setValidatingCoupon(true);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCouponError(data.error || 'Invalid code');
        setAppliedCoupon(null);
      } else {
        setAppliedCoupon(data.coupon);
      }
    } catch {
      setCouponError('Could not validate promo code.');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const finalizeOrder = async () => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          addressLine,
          city,
          district,
          notes,
          paymentMethod,
          bankSlipNote,
          couponCode: appliedCoupon?.code || null,
          items: cart.map((c) => ({
            productId: c.productId,
            variantId: c.variantId,
            variantName: c.variantName,
            quantity: c.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitError(data.error || 'Failed to place order.');
        setBnplModalOpen(false);
        return;
      }
      clearCart();
      router.push(`/track-order?orderNumber=${data.order.orderNumber}&placed=true`);
    } catch {
      setSubmitError('Network error placing order. Please try again.');
      setBnplModalOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (isBnplSelected) {
      setBnplModalOpen(true);
    } else {
      await finalizeOrder();
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-950">Your checkout bag is empty</h1>
        <p className="mt-1 text-sm text-slate-500">
          Add genuine earbuds, smartwatches, or chargers before checking out.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 text-xs font-medium text-white hover:bg-blue-700"
        >
          Browse Gadgets
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">1-Page Express Checkout</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            No account forced • Upfront shipping calculation • Instant BNPL approval
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          <Lock className="h-3.5 w-3.5" /> 256-Bit SSL Encrypted
        </div>
      </div>

      {submitError && (
        <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
          {submitError}
        </div>
      )}

      <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Shipping + Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Delivery Details */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-semibold tracking-tight text-slate-950">1. Delivery Information</h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Kasun Perera"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mobile / WhatsApp Number *
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 077 123 4567"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">District *</label>
                <select
                  value={district}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold focus:border-blue-500 focus:outline-none"
                >
                  {SRI_LANKA_DISTRICTS.map((d) => (
                    <option key={d.district} value={d.district}>
                      {d.district}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City / Town *</label>
                <input
                  type="text"
                  required
                  list="popular-cities"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-blue-500 focus:outline-none"
                />
                <datalist id="popular-cities">
                  {activeDistrictRule.popularCities.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email (For Receipt)
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Street Address / Apartment / Landmark *
              </label>
              <input
                type="text"
                required
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                placeholder="House No, Street Name, Nearest Landmark"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-blue-500 focus:outline-none"
              />
            </div>

            {/* Live Dispatch Speed Callout */}
            <div className="flex items-center gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 px-3.5 py-2.5 text-xs text-blue-900">
              <Truck className="h-4 w-4 text-blue-600 shrink-0" />
              <span>
                <strong>{district} Delivery ETA:</strong> {shippingInfo.etaLabel} (
                {shippingInfo.isFree ? 'FREE Shipping Unlocked!' : formatLKR(shippingInfo.fee)})
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Delivery Notes (Optional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Call before arrival, leave at reception, etc."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Step 2: Payment Method (BNPL Highlighted) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-semibold tracking-tight text-slate-950">
              2. Payment Method (0% BNPL, Card, Bank or COD)
            </h2>

            {/* BNPL Group */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {(['KOKO', 'MINTPAY', 'PAYZY'] as BnplProviderId[])
                .filter((id) => enabledGateways[id])
                .map((providerId) => {
                const p = BNPL_PROVIDERS[providerId];
                const selected = paymentMethod === providerId;
                return (
                  <button
                    key={providerId}
                    type="button"
                    onClick={() => setPaymentMethod(providerId)}
                    className={`flex flex-col items-start rounded-2xl border p-3.5 text-left transition ${
                      selected
                        ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-500/20'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      {providerId === 'KOKO' && <KokoLogo className="h-4 w-auto" />}
                      {providerId === 'MINTPAY' && (
                        <MintpayLogo variant="light" className="h-4 w-auto" />
                      )}
                      {providerId === 'PAYZY' && <PayzyLogo className="h-4 w-auto" />}
                      <span className="text-[10px] font-medium text-emerald-700">0% INT</span>
                    </div>
                    <div className="mt-2 text-xs font-medium text-slate-900">
                      3 × {formatLKR(installments[0].amount)}
                    </div>
                    <div className="text-[10px] text-slate-500">Pay only 1/3 today</div>
                  </button>
                );
              })}
            </div>

            {isBnplSelected && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="text-xs font-medium text-slate-900">
                  {BNPL_PROVIDERS[paymentMethod as BnplProviderId].name} 3-Month Payment Schedule:
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {installments.map((s) => (
                    <div key={s.step} className="rounded-xl bg-white p-2.5 border border-slate-200">
                      <div className="text-[10px] font-bold text-slate-500">{s.dueLabel}</div>
                      <div className="mt-0.5 text-xs font-semibold tracking-tight text-slate-950">
                        {formatLKR(s.amount)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Standard Payment Options */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 pt-1">
              <button
                type="button"
                onClick={() => setPaymentMethod('CARD')}
                className={`flex items-center justify-between gap-2 rounded-2xl border p-3.5 text-left text-xs font-medium ${
                  paymentMethod === 'CARD'
                    ? 'border-blue-600 bg-blue-50/50 text-blue-950'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-blue-600 shrink-0" />
                  <div>
                    <div>Card Online</div>
                    <div className="text-[10px] font-normal text-slate-500">PayHere SSL</div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <VisaLogo className="h-4 w-auto border border-slate-200 rounded" />
                  <MastercardLogo className="h-4 w-auto border border-slate-200 rounded" />
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('BANK_TRANSFER')}
                className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-left text-xs font-bold ${
                  paymentMethod === 'BANK_TRANSFER'
                    ? 'border-blue-600 bg-blue-50/50 text-blue-950'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Building2 className="h-4 w-4 text-indigo-600 shrink-0" />
                <div>
                  <div>Bank Transfer</div>
                  <div className="text-[10px] font-normal text-slate-500">Instant Slip Ref</div>
                </div>
              </button>

              {enabledGateways.COD && (
                <button
                  type="button"
                  onClick={() => setPaymentMethod('COD')}
                  className={`flex items-center gap-2.5 rounded-2xl border p-3.5 text-left text-xs font-bold ${
                    paymentMethod === 'COD'
                      ? 'border-blue-600 bg-blue-50/50 text-blue-950'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Wallet className="h-4 w-4 text-amber-600 shrink-0" />
                  <div>
                    <div>Cash on Delivery</div>
                    <div className="text-[10px] font-normal text-slate-500">
                      +{formatLKR(liveCodFee)} Courier Fee
                    </div>
                  </div>
                </button>
              )}
            </div>

            {paymentMethod === 'BANK_TRANSFER' && (
              <div className="rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-2 text-xs">
                <div className="font-medium text-indigo-950">
                  Direct Bank Transfer Details (No WhatsApp Back-and-Forth Needed!):
                </div>
                <p className="text-slate-600 font-semibold">{liveBankDetails}</p>
                <input
                  type="text"
                  value={bankSlipNote}
                  onChange={(e) => setBankSlipNote(e.target.value)}
                  placeholder="Enter Bank Reference / Slip Transaction ID (e.g. COMB-99412)"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <h2 className="text-base font-semibold tracking-tight text-slate-950">
              Order Summary ({cart.reduce((a, b) => a + b.quantity, 0)} Items)
            </h2>

            <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-12 w-12 rounded-xl object-cover bg-slate-100 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold text-slate-900">{item.name}</div>
                      <div className="text-[11px] text-slate-500">
                        Qty: {item.quantity} {item.variantName ? `• ${item.variantName}` : ''}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-medium text-slate-950 shrink-0">
                    {formatLKR(item.unitPrice * item.quantity)}
                  </div>
                </div>
              ))}
            </div>

            {/* Promo Code Input */}
            <div>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Promo code (Try DEALZ10)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs uppercase focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={validatingCoupon}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-blue-600"
                >
                  Apply
                </button>
              </div>
              {couponError && <p className="mt-1.5 text-[11px] font-semibold text-rose-600">{couponError}</p>}
              {appliedCoupon && (
                <p className="mt-1.5 text-[11px] font-bold text-emerald-600">
                  Applied {appliedCoupon.code}: -{formatLKR(appliedCoupon.discountAmount)} saved!
                </p>
              )}
            </div>

            {/* Totals Breakdown */}
            <div className="space-y-2 border-t border-slate-100 pt-4 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-bold text-slate-900">{formatLKR(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-bold">
                  <span>Promo Discount ({appliedCoupon?.code})</span>
                  <span>-{formatLKR(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Delivery ({district})</span>
                <span className="font-bold text-slate-900">
                  {shippingInfo.isFree ? (
                    <span className="text-emerald-600">FREE</span>
                  ) : (
                    formatLKR(shippingInfo.fee)
                  )}
                </span>
              </div>
              {codFee > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>COD Courier Handling</span>
                  <span className="font-bold text-slate-900">{formatLKR(codFee)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-semibold tracking-tight text-slate-950">
                <span>Total Payable</span>
                <span>{formatLKR(grandTotal)}</span>
              </div>

              {isBnplSelected && (
                <div className="flex justify-between rounded-xl bg-pink-50 px-3 py-2 text-xs font-medium text-pink-700">
                  <span>Due Today via {BNPL_PROVIDERS[paymentMethod as BnplProviderId].name}</span>
                  <span>{formatLKR(installments[0].amount)}</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-medium text-white shadow-lg shadow-blue-600/25 transition hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting
                ? 'Processing Order...'
                : isBnplSelected
                  ? `Pay 1st Installment (${formatLKR(installments[0].amount)}) with ${
                      BNPL_PROVIDERS[paymentMethod as BnplProviderId].name
                    }`
                  : `Complete Order (${formatLKR(grandTotal)})`}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              Official Warranty Receipt & SMS/Email Tracking Included
            </div>
          </div>
        </div>
      </form>

      {/* BNPL Sandbox Gateway Confirmation Modal */}
      {bnplModalOpen && isBnplSelected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span
                className="rounded-lg px-3 py-1 text-xs font-medium text-white"
                style={{
                  backgroundColor: BNPL_PROVIDERS[paymentMethod as BnplProviderId].accentColor,
                }}
              >
                {BNPL_PROVIDERS[paymentMethod as BnplProviderId].name} Secure Sandbox Checkout
              </span>
              <span className="text-xs font-bold text-emerald-600">0% Interest Verified</span>
            </div>

            <div className="mt-4 space-y-3">
              <p className="text-xs text-slate-600">
                Authorize your <strong>1st of 3 installments</strong> for{' '}
                <strong>ElectroDealz.lk</strong>:
              </p>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="font-bold text-slate-900">Charging Card Today (1/3)</span>
                  <span className="text-sm font-semibold tracking-tight text-emerald-700">
                    {formatLKR(installments[0].amount)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>2nd Payment (in 30 days)</span>
                  <span>{formatLKR(installments[1].amount)}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>3rd Payment (in 60 days)</span>
                  <span>{formatLKR(installments[2].amount)}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-slate-600">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Sandbox Card Ending •••• 4242 Ready for Instant Approval</span>
              </div>
            </div>

            <div className="mt-6 flex gap-2.5">
              <button
                type="button"
                onClick={() => setBnplModalOpen(false)}
                disabled={submitting}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={finalizeOrder}
                disabled={submitting}
                className="flex-1 rounded-xl bg-slate-900 py-2.5 text-xs font-medium text-white hover:bg-emerald-600"
              >
                {submitting ? 'Authorizing...' : 'Approve & Place Order'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
