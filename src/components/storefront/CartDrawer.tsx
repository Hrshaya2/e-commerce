'use client';

import React from 'react';
import Link from 'next/link';
import { useShopStore } from '@/store/useShopStore';
import { formatLKR } from '@/lib/format';
import { FREE_SHIPPING_THRESHOLD } from '@/lib/sri-lanka';
import { KokoLogo, MintpayLogo, PayzyLogo } from '@/components/shared/BrandLogos';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, Truck, X } from 'lucide-react';

export function CartDrawer() {
  const { cart, isCartOpen, closeCart, updateQuantity, removeFromCart } = useShopStore();

  if (!isCartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  const perMonth = Math.ceil(subtotal / 3);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-medium text-slate-900">
              Your Gadget Bag ({cart.reduce((a, b) => a + b.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="border-b border-slate-100 bg-slate-50 px-5 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <Truck className="h-4 w-4 text-emerald-600 shrink-0" />
            {remainingForFreeShipping === 0 ? (
              <span className="text-emerald-700 font-bold">
                Unlocked FREE Island-Wide Express Shipping!
              </span>
            ) : (
              <span>
                Add <strong>{formatLKR(remainingForFreeShipping)}</strong> more for{' '}
                <span className="text-emerald-700 font-bold">FREE Island-Wide Shipping</span>
              </span>
            )}
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center text-center">
              <div className="rounded-full bg-slate-100 p-4 text-slate-400">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="mt-3 text-sm font-bold text-slate-800">Your cart is empty</p>
              <p className="mt-1 text-xs text-slate-500">
                Explore flash deals on earbuds, smartwatches & GaN chargers.
              </p>
              <Link
                href="/shop"
                onClick={closeCart}
                className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
              >
                Browse Gadgets
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="flex gap-3.5 rounded-2xl border border-slate-200 p-3 shadow-sm"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-20 w-20 rounded-xl object-cover bg-slate-100 shrink-0"
                />
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <Link
                      href={`/product/${item.slug}`}
                      onClick={closeCart}
                      className="line-clamp-2 text-xs font-bold text-slate-900 hover:text-blue-600"
                    >
                      {item.name}
                    </Link>
                    {item.variantName && (
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        Color/Edition: {item.variantName}
                      </div>
                    )}
                    <div className="mt-1 text-sm font-medium text-slate-950">
                      {formatLKR(item.unitPrice)}
                    </div>
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        className="p-1.5 text-slate-600 hover:text-slate-900"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        className="p-1.5 text-slate-600 hover:text-slate-900"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-600">Subtotal</span>
              <span className="text-lg font-medium text-slate-950">{formatLKR(subtotal)}</span>
            </div>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 tabular-nums">
              <span>
                3 × <strong className="text-slate-900">{formatLKR(perMonth)}</strong> (0%)
              </span>
              <span className="inline-flex items-center gap-2">
                <KokoLogo className="h-3.5 w-auto" />
                <MintpayLogo variant="light" className="h-3 w-auto" />
                <PayzyLogo className="h-3.5 w-auto" />
              </span>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-medium text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700"
            >
              Proceed to 1-Page Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
