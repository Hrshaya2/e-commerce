'use client';

import React, { useState } from 'react';
import { CheckCircle2, Search, ShieldCheck } from 'lucide-react';

interface ClaimRecord {
  id: string;
  claimNumber: string;
  orderNumber: string;
  customerName: string;
  productName: string;
  issueDescription: string;
  status: string;
  adminNotes?: string | null;
  createdAt: string;
}

export default function WarrantyPage() {
  const [lookupQuery, setLookupQuery] = useState('WC-2026-019');
  const [claims, setClaims] = useState<ClaimRecord[]>([]);
  const [searched, setSearched] = useState(false);

  // New Claim Form
  const [orderNumber, setOrderNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [productName, setProductName] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [createdClaim, setCreatedClaim] = useState<ClaimRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupQuery.trim()) return;
    const res = await fetch(`/api/warranty?q=${encodeURIComponent(lookupQuery.trim())}`);
    const data = await res.json();
    setClaims(data.claims || []);
    setSearched(true);
  };

  const handleSubmitClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/warranty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderNumber,
          customerName,
          customerPhone,
          productName,
          issueDescription,
        }),
      });
      const data = await res.json();
      if (res.ok && data.claim) {
        setCreatedClaim(data.claim);
        setOrderNumber('');
        setProductName('');
        setIssueDescription('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="border-b border-slate-200 pb-5">
        <div className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-emerald-600">
          <ShieldCheck className="h-4 w-4" /> Transparent After-Sales Support
        </div>
        <h1 className="mt-1 text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950">
          Digital Warranty & RMA Claim Portal
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          No uncertain phone tag—submit defect reports online and track replacement diagnostics in
          real time.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Check Existing Claim */}
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold tracking-tight text-slate-950">Check Warranty Claim Status</h2>
            <p className="mt-1 text-xs text-slate-500">
              Search by Claim ID (e.g. <strong>WC-2026-019</strong>) or Order ID (e.g.{' '}
              <strong>ED-2026-1001</strong>)
            </p>

            <form onSubmit={handleSearch} className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={lookupQuery}
                  onChange={(e) => setLookupQuery(e.target.value)}
                  placeholder="Enter Claim ID or Order ID"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs font-bold uppercase focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-medium text-white hover:bg-blue-600"
              >
                Check
              </button>
            </form>

            {searched && (
              <div className="mt-5 space-y-3">
                {claims.length === 0 ? (
                  <p className="text-xs text-slate-500">No warranty claims found for that ID.</p>
                ) : (
                  claims.map((c) => (
                    <div
                      key={c.id}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold tracking-tight text-slate-950">{c.claimNumber}</span>
                        <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-medium text-blue-800">
                          {c.status}
                        </span>
                      </div>
                      <div className="font-bold text-slate-700">
                        {c.productName} (Order: {c.orderNumber})
                      </div>
                      <p className="text-slate-600">Reported Issue: {c.issueDescription}</p>
                      {c.adminNotes && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-emerald-900">
                          <strong>Technician Update:</strong> {c.adminNotes}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Register New Claim */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold tracking-tight text-slate-950">Submit a Warranty / Defect Claim</h2>
            <p className="mt-1 text-xs text-slate-500">
              Covered by our direct hardware warranty. Most claims are inspected within 24–48
              working hours.
            </p>

            {createdClaim && (
              <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
                <div className="flex items-center gap-1.5 font-medium">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Claim Registered: {createdClaim.claimNumber}
                </div>
                <p className="mt-1">
                  Bring or courier your item with Order ID <strong>{createdClaim.orderNumber}</strong>{' '}
                  to our Mount Lavinia service desk. Track updates anytime on the left!
                </p>
              </div>
            )}

            <form onSubmit={handleSubmitClaim} className="mt-4 space-y-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="Order ID (e.g. ED-2026-1001)"
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs uppercase focus:border-blue-500 focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your Full Name"
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Mobile / WhatsApp Number"
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-blue-500 focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Product Name / Model"
                  className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs focus:border-blue-500 focus:outline-none"
                />
              </div>
              <textarea
                rows={3}
                required
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
                placeholder="Describe the issue clearly (e.g. charging case LED not lighting up, left bud audio drop)..."
                className="w-full rounded-xl border border-slate-200 p-3.5 text-xs focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-emerald-600 py-3 text-xs font-medium text-white hover:bg-emerald-700"
              >
                {submitting ? 'Submitting Claim...' : 'Register Digital Warranty Claim'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
