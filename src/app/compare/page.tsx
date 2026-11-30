'use client';

import React from 'react';
import Link from 'next/link';
import { useShopStore } from '@/store/useShopStore';
import { formatLKR } from '@/lib/format';
import { ArrowLeftRight, ShieldCheck, ShoppingBag, Star, Trash2, X } from 'lucide-react';

export default function ComparePage() {
  const { compareItems, removeFromCompare, clearCompare, addToCart } = useShopStore();

  const allSpecKeys = Array.from(
    new Set(compareItems.flatMap((item) => Object.keys(item.specs || {})))
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-blue-600">
            <ArrowLeftRight className="h-4 w-4" /> Side-by-Side Spec Matrix
          </div>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">Compare Tech Gadgets</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Compare technical specs, warranty coverage, and 3-month BNPL installments side-by-side
          </p>
        </div>

        {compareItems.length > 0 && (
          <button
            type="button"
            onClick={clearCompare}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-600"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear All
          </button>
        )}
      </div>

      {compareItems.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <p className="text-base font-medium text-slate-900">
            No gadgets added to comparison yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Click the Compare icon on any product card to compare up to 4 gadgets side-by-side.
          </p>
          <Link
            href="/shop"
            className="mt-5 inline-block rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-medium text-white hover:bg-blue-700"
          >
            Browse Gadgets
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="w-48 bg-slate-50 p-4 text-xs font-medium uppercase text-slate-500">
                  Gadget Overview
                </th>
                {compareItems.map((item) => {
                  const effective = item.salePrice ?? item.price;
                  return (
                    <th key={item.id} className="relative w-64 border-l border-slate-100 p-4 align-top">
                      <button
                        type="button"
                        onClick={() => removeFromCompare(item.id)}
                        className="absolute right-3 top-3 rounded-full bg-slate-100 p-1 text-slate-500 hover:bg-rose-100 hover:text-rose-600"
                        title="Remove"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-36 w-36 rounded-xl object-cover bg-slate-100 mx-auto"
                      />
                      <div className="mt-3 text-[11px] font-bold uppercase text-blue-600">
                        {item.brandName}
                      </div>
                      <Link
                        href={`/product/${item.slug}`}
                        className="mt-0.5 block text-xs font-medium text-slate-900 hover:text-blue-600 line-clamp-2"
                      >
                        {item.name}
                      </Link>
                      <div className="mt-2 text-base font-semibold tracking-tight text-slate-950">
                        {formatLKR(effective)}
                      </div>
                      <div className="text-[11px] font-semibold text-pink-600">
                        3 × {formatLKR(Math.ceil(effective / 3))} (0% BNPL)
                      </div>

                      {item.stock > 0 ? (
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              productId: item.id,
                              slug: item.slug,
                              name: item.name,
                              image: item.image,
                              sku: item.slug.toUpperCase().slice(0, 10),
                              unitPrice: effective,
                              originalPrice: item.price,
                              warrantyMonths: item.warrantyMonths,
                              maxStock: item.stock,
                              quantity: 1,
                            })
                          }
                          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2 text-xs font-bold text-white hover:bg-blue-600"
                        >
                          <ShoppingBag className="h-3.5 w-3.5" /> Add to Cart
                        </button>
                      ) : (
                        <span className="mt-3 block rounded-xl bg-slate-100 py-2 text-center text-xs font-bold text-slate-500">
                          Out of Stock
                        </span>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              <tr>
                <td className="bg-slate-50 p-3.5 font-bold text-slate-700">Buyer Rating</td>
                {compareItems.map((item) => (
                  <td key={item.id} className="border-l border-slate-100 p-3.5 font-bold text-slate-900">
                    <span className="inline-flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      {item.rating.toFixed(1)} / 5.0
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="bg-slate-50 p-3.5 font-bold text-slate-700">Official Warranty</td>
                {compareItems.map((item) => (
                  <td key={item.id} className="border-l border-slate-100 p-3.5 font-semibold text-emerald-700">
                    <span className="inline-flex items-center gap-1">
                      <ShieldCheck className="h-4 w-4" />
                      {item.warrantyMonths} Months Direct Warranty
                    </span>
                  </td>
                ))}
              </tr>
              {allSpecKeys.map((specKey) => (
                <tr key={specKey}>
                  <td className="bg-slate-50 p-3.5 font-bold text-slate-700">{specKey}</td>
                  {compareItems.map((item) => (
                    <td key={item.id} className="border-l border-slate-100 p-3.5 text-slate-700">
                      {item.specs?.[specKey] || '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
