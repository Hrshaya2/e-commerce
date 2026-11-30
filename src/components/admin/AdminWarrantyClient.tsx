'use client';

import React, { useState } from 'react';
import {
  Barcode,
  BellRing,
  CheckCircle2,
  MessageCircle,
  Plus,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';

interface ClaimItem {
  id: string;
  claimNumber: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  productName: string;
  issueDescription: string;
  status: string;
  adminNotes: string | null;
}

interface WaitlistItem {
  id: string;
  email: string;
  phone: string | null;
  notified: boolean;
  product: { name: string; sku: string; stock: number };
}

interface SerialMatch {
  orderItemId: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  productName: string;
  sku: string;
  serialNumber: string | null;
  warrantyMonths: number;
  purchaseDate: string;
  expiryDate: string;
  isValid: boolean;
  daysLeft: number;
}

export function AdminWarrantyClient({
  initialClaims,
  waitlistEntries,
}: {
  initialClaims: ClaimItem[];
  waitlistEntries: WaitlistItem[];
}) {
  const [claims, setClaims] = useState<ClaimItem[]>(initialClaims);

  // Instant Serial / Order Warranty Lookup
  const [serialQuery, setSerialQuery] = useState('SN-ANK-882104');
  const [serialMatches, setSerialMatches] = useState<SerialMatch[]>([]);
  const [serialSearched, setSerialSearched] = useState(false);

  // Walk-in RMA Modal
  const [rmaModalOpen, setRmaModalOpen] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [productName, setProductName] = useState('');
  const [issueDescription, setIssueDescription] = useState('');

  const handleSerialLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serialQuery.trim()) return;
    const res = await fetch(`/api/warranty/lookup?q=${encodeURIComponent(serialQuery.trim())}`);
    const data = await res.json();
    setSerialMatches(data.matches || []);
    setSerialSearched(true);
  };

  const updateClaim = async (id: string, patch: { status?: string; adminNotes?: string }) => {
    const res = await fetch('/api/warranty', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...patch }),
    });
    const data = await res.json();
    if (res.ok && data.claim) {
      setClaims((prev) => prev.map((c) => (c.id === id ? { ...c, ...data.claim } : c)));
    }
  };

  const submitWalkInClaim = async (e: React.FormEvent) => {
    e.preventDefault();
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
      setClaims([data.claim, ...claims]);
      setRmaModalOpen(false);
      setOrderNumber('');
      setCustomerName('');
      setCustomerPhone('');
      setProductName('');
      setIssueDescription('');
    }
  };

  const buildRmaWhatsApp = (c: ClaimItem) => {
    const digits = c.customerPhone.replace(/\D/g, '');
    const intl = digits.startsWith('0') ? `94${digits.slice(1)}` : digits;
    const msg = `Hi ${c.customerName}, update on your ElectroDealz.lk Warranty Claim *${c.claimNumber}* (${c.productName}): Status is *${c.status}*. ${
      c.adminNotes ? `Technician Note: ${c.adminNotes}` : ''
    }`;
    return `https://wa.me/${intl}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Serial Warranty Checker, RMA Desk & Waitlists
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Verify hardware serial expiry dates instantly, log showroom RMAs & notify restock leads
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRmaModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-medium text-white hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" /> Log Walk-in RMA Ticket
        </button>
      </div>

      {/* Instant Serial Number / Order Warranty Expiry Checker */}
      <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-blue-50/50 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-indigo-700">
          <Barcode className="h-4 w-4" /> Instant Serial Number / Order Warranty Validator
        </div>

        <form onSubmit={handleSerialLookup} className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={serialQuery}
              onChange={(e) => setSerialQuery(e.target.value)}
              placeholder="Enter Serial # (SN-ANK-882104), Order ID (ED-2026-1001), or Customer Phone..."
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-xs font-bold uppercase focus:border-indigo-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-medium text-white hover:bg-indigo-600"
          >
            Verify Coverage
          </button>
        </form>

        {serialSearched && (
          <div className="space-y-2.5">
            {serialMatches.length === 0 ? (
              <p className="text-xs font-semibold text-rose-600">
                No matching serial number or order item found in warranty registry.
              </p>
            ) : (
              serialMatches.map((m) => (
                <div
                  key={m.orderItemId}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-xs"
                >
                  <div>
                    <div className="font-semibold tracking-tight text-slate-950">
                      {m.productName} ({m.sku})
                    </div>
                    <div className="mt-0.5 text-slate-600">
                      Order: <strong>{m.orderNumber}</strong> • Buyer: {m.customerName} (
                      {m.customerPhone}) • S/N:{' '}
                      <strong className="font-mono text-indigo-700">
                        {m.serialNumber || 'Unassigned'}
                      </strong>
                    </div>
                    <div className="mt-1 text-[11px] text-slate-500">
                      Purchased: {new Date(m.purchaseDate).toLocaleDateString()} • Expires:{' '}
                      <strong>{new Date(m.expiryDate).toLocaleDateString()}</strong> (
                      {m.warrantyMonths}M coverage)
                    </div>
                  </div>

                  {m.isValid ? (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-100 px-3 py-1.5 font-medium text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" /> UNDER WARRANTY ({m.daysLeft} days left)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-rose-100 px-3 py-1.5 font-medium text-rose-700">
                      <XCircle className="h-4 w-4" /> WARRANTY EXPIRED
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Main Split: Active RMA Queue + Restock Waitlist */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* RMA Claims */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-slate-950">
            <ShieldCheck className="h-4 w-4 text-emerald-600" /> Active RMA Tickets ({claims.length})
          </div>

          {claims.map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-semibold tracking-tight text-slate-950">{c.claimNumber}</span>
                  <span className="ml-2 text-slate-500">Order: {c.orderNumber}</span>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={c.status}
                    onChange={(e) => updateClaim(c.id, { status: e.target.value })}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-medium text-blue-700"
                  >
                    {[
                      'SUBMITTED',
                      'INSPECTING',
                      'APPROVED_REPLACEMENT',
                      'RESOLVED',
                      'REJECTED',
                    ].map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <a
                    href={buildRmaWhatsApp(c)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 font-bold text-emerald-800 hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> Alert Buyer
                  </a>
                </div>
              </div>

              <div>
                <div className="font-bold text-slate-800">
                  {c.productName} — {c.customerName} ({c.customerPhone})
                </div>
                <p className="mt-1 text-slate-600">{c.issueDescription}</p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1">
                  Technician Diagnostic Note (Live on Customer /warranty Portal)
                </label>
                <input
                  type="text"
                  defaultValue={c.adminNotes || ''}
                  placeholder="Enter diagnostic findings or replacement serial number..."
                  onBlur={(e) => {
                    if (e.target.value !== (c.adminNotes || '')) {
                      updateClaim(c.id, { adminNotes: e.target.value });
                    }
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Waitlist Subscribers */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold tracking-tight text-slate-950">
              <BellRing className="h-4 w-4 text-amber-500" /> Out-of-Stock Waitlist Leads (
              {waitlistEntries.length})
            </div>
            <p className="text-xs text-slate-500">
              Ping high-intent buyers directly via WhatsApp as soon as shipments arrive!
            </p>

            <div className="divide-y divide-slate-100 text-xs">
              {waitlistEntries.map((entry) => {
                const digits = (entry.phone || '').replace(/\D/g, '');
                const intl = digits.startsWith('0') ? `94${digits.slice(1)}` : digits;
                return (
                  <div key={entry.id} className="py-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate font-bold text-slate-900">{entry.product.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {entry.email} {entry.phone ? `• ${entry.phone}` : ''}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {intl && (
                        <a
                          href={`https://wa.me/${intl}?text=${encodeURIComponent(
                            `Good news from ElectroDealz.lk! "${entry.product.name}" is back in stock now!`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100"
                          title="Send WhatsApp Restock Alert"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                        </a>
                      )}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                          entry.notified
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {entry.notified ? 'Notified' : 'Waiting'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Walk-In RMA Creation Modal */}
      {rmaModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold tracking-tight text-slate-950">Log Showroom RMA Ticket</h2>
              <button
                type="button"
                onClick={() => setRmaModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={submitWalkInClaim} className="space-y-3">
              <input
                type="text"
                required
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                placeholder="Order ID (e.g. ED-2026-1001)"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 uppercase font-bold"
              />
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Customer Name"
                  className="rounded-xl border border-slate-200 px-3 py-2"
                />
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="rounded-xl border border-slate-200 px-3 py-2"
                />
              </div>
              <input
                type="text"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Gadget Model"
                className="w-full rounded-xl border border-slate-200 px-3 py-2"
              />
              <textarea
                rows={3}
                required
                value={issueDescription}
                onChange={(e) => setIssueDescription(e.target.value)}
                placeholder="Customer reported fault & physical condition..."
                className="w-full rounded-xl border border-slate-200 p-2.5"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-emerald-600 py-3 font-medium text-white hover:bg-emerald-700"
              >
                Issue RMA Ticket
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
