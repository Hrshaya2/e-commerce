'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Check, EyeOff, Plus, Star, Trash2, X } from 'lucide-react';

interface AdminReviewRow {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  verified: boolean;
  approved: boolean;
  createdAt: string;
  product: { id: string; name: string; slug: string };
}

export function AdminReviewsClient({
  initialReviews,
  products,
}: {
  initialReviews: AdminReviewRow[];
  products: Array<{ id: string; name: string; slug: string }>;
}) {
  const [reviews, setReviews] = useState<AdminReviewRow[]>(initialReviews);
  const [modalOpen, setModalOpen] = useState(false);
  const [productId, setProductId] = useState(products[0]?.id || '');
  const [customerName, setCustomerName] = useState('');
  const [rating, setRating] = useState('5');
  const [comment, setComment] = useState('');

  const toggleApproved = async (id: string, approved: boolean) => {
    const res = await fetch('/api/admin/reviews', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, approved }),
    });
    if (res.ok) {
      setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, approved } : r)));
    }
  };

  const deleteReview = async (id: string) => {
    const res = await fetch(`/api/admin/reviews?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
    }
  };

  const addVerifiedReview = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, customerName, rating: Number(rating), comment }),
    });
    const data = await res.json();
    const prod = products.find((p) => p.id === productId);
    if (res.ok && data.review && prod) {
      setReviews([
        {
          ...data.review,
          createdAt: new Date().toISOString(),
          product: prod,
        },
        ...reviews,
      ]);
      setCustomerName('');
      setComment('');
      setModalOpen(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Buyer Reviews & Social Proof</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Moderate storefront gadget reviews or add verified WhatsApp/Google buyer testimonials
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" /> Add Verified Testimonial
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {reviews.map((r) => (
          <div
            key={r.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-900">{r.customerName}</span>
                <div className="flex items-center gap-0.5 text-amber-400">
                  {Array.from({ length: r.rating }).map((_, idx) => (
                    <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
              </div>
              <Link
                href={`/product/${r.product.slug}`}
                target="_blank"
                className="mt-0.5 block font-bold text-blue-600 hover:underline"
              >
                {r.product.name}
              </Link>
              <p className="mt-2 text-slate-600 leading-relaxed">&ldquo;{r.comment}&rdquo;</p>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => toggleApproved(r.id, !r.approved)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium ${
                  r.approved
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {r.approved ? (
                  <>
                    <Check className="h-3 w-3" /> Published on Store
                  </>
                ) : (
                  <>
                    <EyeOff className="h-3 w-3" /> Hidden
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => deleteReview(r.id)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold tracking-tight text-slate-950">Add Verified Buyer Review</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={addVerifiedReview} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700">Gadget</label>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="font-bold text-slate-700">Buyer Name & City *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ruwan (Gampaha)"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Rating</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold"
                  >
                    <option value="5">5 Stars</option>
                    <option value="4">4 Stars</option>
                    <option value="3">3 Stars</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700">Review Comment *</label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-2.5"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 py-3 font-medium text-white hover:bg-blue-700"
              >
                Publish Review
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
