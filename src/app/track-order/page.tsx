'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { formatLKR } from '@/lib/format';
import { CheckCircle2, Package, PackageSearch, ShieldCheck, Truck } from 'lucide-react';

interface TrackedOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  addressLine: string;
  city: string;
  district: string;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  codFee: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  bnplReference?: string | null;
  status: string;
  courierName?: string | null;
  trackingNumber?: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    productName: string;
    productImage: string;
    variantName?: string | null;
    sku: string;
    quantity: number;
    unitPrice: number;
    warrantyMonths: number;
    serialNumber?: string | null;
  }>;
}

const STEPS = ['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'];

function TrackOrderInner() {
  const searchParams = useSearchParams();
  const initialOrderNum = searchParams.get('orderNumber') || '';
  const justPlaced = searchParams.get('placed') === 'true';

  const [orderNumber, setOrderNumber] = useState(initialOrderNum);
  const [contact, setContact] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchOrder = async (num: string, contactVal = '') => {
    if (!num.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(
        `/api/orders/track?orderNumber=${encodeURIComponent(
          num.trim()
        )}&contact=${encodeURIComponent(contactVal.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Order not found.');
        setOrder(null);
      } else {
        setOrder(data.order);
      }
    } catch {
      setError('Unable to look up order right now.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNum) {
      fetchOrder(initialOrderNum);
    }
  }, [initialOrderNum]);

  const currentStepIdx = order ? Math.max(0, STEPS.indexOf(order.status)) : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 space-y-8">
      {justPlaced && order && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-950 shadow-sm">
          <div className="flex items-center gap-2 text-base font-semibold tracking-tight text-emerald-800">
            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            Order Confirmed! Thank you, {order.customerName}!
          </div>
          <p className="mt-1 text-xs sm:text-sm text-emerald-800">
            Your Order ID is <strong>{order.orderNumber}</strong>. Save this ID to track live
            courier dispatch or register digital warranty claims anytime.
          </p>
        </div>
      )}

      {/* Search Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-blue-600">
          <PackageSearch className="h-4 w-4" /> Real-Time Self-Service Tracker
        </div>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">Track Your Gadget Order</h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Enter your Order ID below (try sample order{' '}
          <button
            type="button"
            onClick={() => {
              setOrderNumber('ED-2026-1001');
              fetchOrder('ED-2026-1001');
            }}
            className="font-bold text-blue-600 underline"
          >
            ED-2026-1001
          </button>
          ) — no account login required.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            fetchOrder(orderNumber, contact);
          }}
          className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-12"
        >
          <input
            type="text"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="Order ID (e.g. ED-2026-1001)"
            className="sm:col-span-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs font-bold uppercase focus:border-blue-500 focus:bg-white focus:outline-none"
          />
          <input
            type="text"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Phone or Email (Optional verification)"
            className="sm:col-span-5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs focus:border-blue-500 focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="sm:col-span-2 rounded-xl bg-slate-900 py-3 text-xs font-medium text-white hover:bg-blue-600"
          >
            {loading ? 'Checking...' : 'Track'}
          </button>
        </form>

        {error && (
          <div className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-xs font-bold text-rose-600">
            {error}
          </div>
        )}
      </div>

      {/* Tracked Result */}
      {order && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <span className="text-xs font-bold text-slate-400">ORDER NUMBER</span>
              <h2 className="text-xl font-semibold tracking-tight text-slate-950">{order.orderNumber}</h2>
              <p className="text-xs text-slate-500">
                Delivering to {order.customerName} — {order.addressLine}, {order.city} (
                {order.district})
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
                Payment: {order.paymentMethod} ({order.paymentStatus})
              </span>
              {order.bnplReference && (
                <span className="rounded-xl bg-pink-50 px-3 py-1.5 text-xs font-bold text-pink-700">
                  Ref: {order.bnplReference}
                </span>
              )}
            </div>
          </div>

          {/* 5-Stage Progress Pipeline */}
          {order.status === 'CANCELLED' ? (
            <div className="rounded-2xl bg-rose-50 p-4 text-xs font-bold text-rose-700">
              This order has been cancelled.
            </div>
          ) : (
            <div className="grid grid-cols-5 gap-2">
              {STEPS.map((step, idx) => {
                const done = idx <= currentStepIdx;
                return (
                  <div key={step} className="text-center">
                    <div
                      className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full text-xs font-medium transition ${
                        done
                          ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <div
                      className={`mt-2 text-[10px] sm:text-xs font-medium ${
                        done ? 'text-slate-900' : 'text-slate-400'
                      }`}
                    >
                      {step}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Courier Waybill Box */}
          {order.trackingNumber && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-4 text-xs">
              <div className="flex items-center gap-2.5">
                <Truck className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="font-medium text-slate-900">
                    Dispatched via {order.courierName || 'Express Courier'}
                  </div>
                  <div className="text-slate-600">
                    Waybill / Tracking Number: <strong>{order.trackingNumber}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Items + Serial Warranty */}
          <div>
            <h3 className="text-xs font-medium uppercase tracking-wider text-slate-500 mb-3">
              Items & Digital Warranty Coverage
            </h3>
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
              {order.items.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      className="h-14 w-14 rounded-xl object-cover bg-slate-100"
                    />
                    <div>
                      <div className="text-xs font-medium text-slate-900">
                        {item.productName}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        SKU: {item.sku} • Qty: {item.quantity}
                        {item.variantName ? ` • ${item.variantName}` : ''}
                      </div>
                      <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        {item.warrantyMonths}M Official Warranty
                        {item.serialNumber ? ` (S/N: ${item.serialNumber})` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="text-sm font-semibold tracking-tight text-slate-950">
                    {formatLKR(item.unitPrice * item.quantity)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4">
            <Link
              href="/warranty"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline"
            >
              <Package className="h-4 w-4" /> Need after-sales help? Open Digital Warranty Claim →
            </Link>
            <div className="text-base font-semibold tracking-tight text-slate-950">
              Order Total: {formatLKR(order.totalAmount)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-slate-500">Loading tracker...</div>}>
      <TrackOrderInner />
    </Suspense>
  );
}
