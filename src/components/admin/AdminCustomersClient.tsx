'use client';

import React, { useState } from 'react';
import { formatLKR } from '@/lib/format';
import { Award, Download, Eye, MessageCircle, Search, Users, X } from 'lucide-react';

export interface CustomerCrmRow {
  key: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  district: string;
  orderCount: number;
  totalSpent: number;
  lastOrderDate: string;
  preferredPayment: string;
  orders: Array<{
    orderNumber: string;
    totalAmount: number;
    paymentMethod: string;
    status: string;
    createdAt: string;
  }>;
}

export function AdminCustomersClient({ customers }: { customers: CustomerCrmRow[] }) {
  const [query, setQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerCrmRow | null>(null);

  const filtered = customers.filter((c) =>
    `${c.name} ${c.phone} ${c.email} ${c.city} ${c.district}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  const exportCsv = () => {
    const headers = [
      'CustomerName',
      'Phone',
      'Email',
      'City',
      'District',
      'OrdersCount',
      'LifetimeSpendLKR',
      'PreferredPayment',
    ];
    const rows = filtered.map((c) => [
      `"${c.name}"`,
      c.phone,
      c.email,
      `"${c.city}"`,
      c.district,
      c.orderCount,
      c.totalSpent,
      c.preferredPayment,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'electrodealz-customers-crm.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const makeWhatsAppPromo = (c: CustomerCrmRow) => {
    const digits = c.phone.replace(/\D/g, '');
    const intl = digits.startsWith('0') ? `94${digits.slice(1)}` : digits;
    const msg = `Hi ${c.name}! Thank you for being a valued ElectroDealz.lk customer. Enjoy LKR 500 OFF your next gadget with VIP code WELCOME500!`;
    return `https://wa.me/${intl}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">Customers & VIP CRM Directory</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Track buyer lifetime value, repeat gadget shoppers, order history & 1-click WhatsApp
            outreach
          </p>
        </div>

        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
        >
          <Download className="h-4 w-4" /> Export CRM CSV
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-400">Unique Buyers</div>
          <div className="mt-1 text-2xl font-semibold tracking-tight text-slate-950">{customers.length}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-400">VIP Buyers (≥ LKR 25k)</div>
          <div className="mt-1 text-2xl font-semibold tracking-tight text-indigo-600">
            {customers.filter((c) => c.totalSpent >= 25000).length}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-bold uppercase text-slate-400">Avg Lifetime Value</div>
          <div className="mt-1 text-2xl font-semibold tracking-tight text-emerald-700">
            {formatLKR(
              customers.length
                ? Math.round(
                    customers.reduce((s, c) => s + c.totalSpent, 0) / customers.length
                  )
                : 0
            )}
          </div>
        </div>
      </div>

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search customer name, phone, or city..."
          className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[800px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-500">
              <th className="p-4 font-medium">Customer</th>
              <th className="p-4 font-medium">Location</th>
              <th className="p-4 font-medium">Orders</th>
              <th className="p-4 font-medium">Preferred Pay</th>
              <th className="p-4 font-medium">Lifetime Spend</th>
              <th className="p-4 text-right font-medium">CRM Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((c) => {
              const isVip = c.totalSpent >= 25000 || c.orderCount >= 2;
              return (
                <tr key={c.key} className="hover:bg-slate-50">
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-slate-900">{c.name}</span>
                      {isVip && (
                        <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-800">
                          <Award className="h-3 w-3" /> VIP
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {c.phone} • {c.email}
                    </div>
                  </td>
                  <td className="p-4 text-slate-600">
                    {c.city}, {c.district}
                  </td>
                  <td className="p-4 font-bold text-slate-900">{c.orderCount} order(s)</td>
                  <td className="p-4">
                    <span className="rounded-lg bg-slate-100 px-2 py-1 font-bold text-slate-700">
                      {c.preferredPayment}
                    </span>
                  </td>
                  <td className="p-4 font-semibold tracking-tight text-slate-950">{formatLKR(c.totalSpent)}</td>
                  <td className="p-4 text-right space-x-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedCustomer(c)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 font-bold text-slate-700 hover:bg-slate-100"
                    >
                      <Eye className="h-3.5 w-3.5" /> History
                    </button>
                    <a
                      href={makeWhatsAppPromo(c)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Customer History Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-slate-950">{selectedCustomer.name}</h2>
                  <p className="text-[11px] text-slate-500">
                    {selectedCustomer.phone} • {selectedCustomer.city}, {selectedCustomer.district}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto">
              {selectedCustomer.orders.map((o) => (
                <div key={o.orderNumber} className="flex items-center justify-between py-3">
                  <div>
                    <div className="font-semibold tracking-tight text-slate-900">{o.orderNumber}</div>
                    <div className="text-[11px] text-slate-500">
                      {new Date(o.createdAt).toLocaleDateString()} • {o.paymentMethod} • {o.status}
                    </div>
                  </div>
                  <div className="font-semibold tracking-tight text-slate-950">{formatLKR(o.totalAmount)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
