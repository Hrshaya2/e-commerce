'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { formatLKR } from '@/lib/format';
import {
  AlertTriangle,
  ArrowRight,
  Boxes,
  CreditCard,
  DollarSign,
  Download,
  PackageCheck,
  TrendingUp,
  Trophy,
} from 'lucide-react';

interface DashboardOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  city: string;
  district: string;
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  createdAt: string;
  items: Array<{
    productId: string;
    productName: string;
    sku: string;
    quantity: number;
    unitPrice: number;
  }>;
}

interface DashboardProduct {
  id: string;
  name: string;
  sku: string;
  price: number;
  salePrice: number | null;
  costPrice: number | null;
  stock: number;
  brandName: string;
}

interface Props {
  orders: DashboardOrder[];
  products: DashboardProduct[];
  openClaimsCount: number;
  waitlistCount: number;
}

export function AdminDashboardClient({
  orders,
  products,
  openClaimsCount,
  waitlistCount,
}: Props) {
  const [range, setRange] = useState<'ALL' | 'TODAY' | '7D' | '30D'>('ALL');

  const costMap = useMemo(
    () => Object.fromEntries(products.map((p) => [p.id, p.costPrice ?? Math.round((p.salePrice ?? p.price) * 0.75)])),
    [products]
  );

  const filteredOrders = useMemo(() => {
    const now = Date.now();
    return orders.filter((o) => {
      if (range === 'ALL') return true;
      const ageMs = now - new Date(o.createdAt).getTime();
      if (range === 'TODAY') return ageMs <= 24 * 3600 * 1000;
      if (range === '7D') return ageMs <= 7 * 24 * 3600 * 1000;
      if (range === '30D') return ageMs <= 30 * 24 * 3600 * 1000;
      return true;
    });
  }, [orders, range]);

  const activeOrders = filteredOrders.filter((o) => o.status !== 'CANCELLED');
  const grossRevenue = activeOrders.reduce((s, o) => s + o.totalAmount, 0);
  const aov = activeOrders.length > 0 ? Math.round(grossRevenue / activeOrders.length) : 0;

  // Estimate Net Profit from item unitPrice - costPrice - order discounts
  let totalCostOfGoods = 0;
  let totalUnitsSold = 0;
  const productSalesMap: Record<
    string,
    { name: string; sku: string; units: number; revenue: number }
  > = {};

  for (const order of activeOrders) {
    for (const item of order.items) {
      const unitCost = costMap[item.productId] ?? Math.round(item.unitPrice * 0.75);
      totalCostOfGoods += unitCost * item.quantity;
      totalUnitsSold += item.quantity;

      if (!productSalesMap[item.productId]) {
        productSalesMap[item.productId] = {
          name: item.productName,
          sku: item.sku,
          units: 0,
          revenue: 0,
        };
      }
      productSalesMap[item.productId].units += item.quantity;
      productSalesMap[item.productId].revenue += item.unitPrice * item.quantity;
    }
  }

  const totalDiscounts = activeOrders.reduce((s, o) => s + o.discountAmount, 0);
  const estimatedProfit = Math.max(0, grossRevenue - totalCostOfGoods - totalDiscounts);
  const profitMarginPct =
    grossRevenue > 0 ? Math.round((estimatedProfit / grossRevenue) * 100) : 0;

  // Inventory Valuation
  const totalStockUnits = products.reduce((s, p) => s + p.stock, 0);
  const stockRetailValue = products.reduce(
    (s, p) => s + (p.salePrice ?? p.price) * p.stock,
    0
  );
  const lowStockProducts = products.filter((p) => p.stock <= 10);

  // Payment breakdown
  const paymentCounts: Record<string, number> = {};
  for (const o of activeOrders) {
    paymentCounts[o.paymentMethod] = (paymentCounts[o.paymentMethod] || 0) + o.totalAmount;
  }
  const bnplRevenue =
    (paymentCounts.KOKO || 0) + (paymentCounts.MINTPAY || 0) + (paymentCounts.PAYZY || 0);
  const bnplShare = grossRevenue > 0 ? Math.round((bnplRevenue / grossRevenue) * 100) : 0;

  const topProducts = Object.values(productSalesMap)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const pendingCount = filteredOrders.filter((o) =>
    ['PENDING', 'CONFIRMED', 'PACKED'].includes(o.status)
  ).length;

  const handleExportCsv = () => {
    const headers = [
      'OrderNumber',
      'Date',
      'Customer',
      'Phone',
      'City',
      'District',
      'PaymentMethod',
      'PaymentStatus',
      'FulfillmentStatus',
      'TotalLKR',
    ];
    const rows = filteredOrders.map((o) => [
      o.orderNumber,
      new Date(o.createdAt).toISOString().slice(0, 10),
      `"${o.customerName.replace(/"/g, '""')}"`,
      o.customerPhone,
      `"${o.city}"`,
      o.district,
      o.paymentMethod,
      o.paymentStatus,
      o.status,
      o.totalAmount,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `electrodealz-sales-${range.toLowerCase()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header + Date Filter + Export */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Executive Revenue & Profit Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Track gross sales, net hardware margins, BNPL share, inventory valuation & top SKUs
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
            {[
              { id: 'ALL', label: 'All Time' },
              { id: 'TODAY', label: 'Today' },
              { id: '7D', label: '7 Days' },
              { id: '30D', label: '30 Days' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRange(tab.id as 'ALL' | 'TODAY' | '7D' | '30D')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  range === tab.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" /> Export Sales CSV
          </button>
        </div>
      </div>

      {/* 4 Primary KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Gross Sales</span>
            <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
              <DollarSign className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">{formatLKR(grossRevenue)}</div>
          <div className="mt-1 text-xs text-slate-500">
            {activeOrders.length} orders • Avg Basket <strong>{formatLKR(aov)}</strong>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Estimated Net Profit</span>
            <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-semibold tracking-tight text-emerald-700">
            {formatLKR(estimatedProfit)}
          </div>
          <div className="mt-1 text-xs font-semibold text-emerald-600">
            ~{profitMarginPct}% Gross Margin • {totalUnitsSold} units sold
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">BNPL Conversion</span>
            <div className="rounded-xl bg-pink-50 p-2 text-pink-600">
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">{bnplShare}% of Revenue</div>
          <div className="mt-1 text-xs text-slate-500">
            {formatLKR(bnplRevenue)} via Koko / Mintpay / Payzy
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">Warehouse Valuation</span>
            <div className="rounded-xl bg-indigo-50 p-2 text-indigo-600">
              <Boxes className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">
            {formatLKR(stockRetailValue)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {totalStockUnits} total units in stock • {openClaimsCount} RMA • {waitlistCount}{' '}
            waitlist
          </div>
        </div>
      </div>

      {/* Actionable Queue Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-200 bg-gradient-to-r from-blue-50 via-white to-indigo-50 px-5 py-4">
        <div className="flex items-center gap-3 text-xs sm:text-sm">
          <PackageCheck className="h-5 w-5 text-blue-600 shrink-0" />
          <span>
            You have <strong>{pendingCount} active order(s)</strong> awaiting packing/courier
            dispatch and{' '}
            <strong>
              {lowStockProducts.filter((p) => p.stock === 0).length} sold-out gadget(s)
            </strong>{' '}
            with customer waitlists.
          </span>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/orders"
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
          >
            Fulfill Orders →
          </Link>
          <Link
            href="/admin/warranty"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            RMA Queue ({openClaimsCount})
          </Link>
        </div>
      </div>

      {/* Split Analytics Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Payment Channel Breakdown */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold tracking-tight text-slate-950">Payment Gateway Mix</h2>
          <p className="text-xs text-slate-500">Revenue split by checkout method</p>

          <div className="mt-5 space-y-3.5">
            {[
              { key: 'KOKO', label: 'Koko 3x BNPL', color: 'bg-pink-500' },
              { key: 'MINTPAY', label: 'Mintpay 3x BNPL', color: 'bg-emerald-500' },
              { key: 'PAYZY', label: 'Payzy BNPL', color: 'bg-indigo-500' },
              { key: 'COD', label: 'Cash on Delivery', color: 'bg-amber-500' },
              { key: 'POS_CASH', label: 'Walk-in Showroom POS', color: 'bg-teal-600' },
              { key: 'CARD', label: 'Visa / MasterCard', color: 'bg-blue-600' },
              { key: 'BANK_TRANSFER', label: 'Bank Slip Transfer', color: 'bg-slate-700' },
            ].map((row) => {
              const val = paymentCounts[row.key] || 0;
              const pct = grossRevenue > 0 ? Math.round((val / grossRevenue) * 100) : 0;
              return (
                <div key={row.key}>
                  <div className="flex justify-between text-xs font-bold text-slate-700 mb-1">
                    <span>{row.label}</span>
                    <span>
                      {formatLKR(val)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${row.color}`}
                      style={{ width: `${Math.max(pct, val > 0 ? 4 : 0)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Selling Gadgets */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-500" />
            <h2 className="text-base font-semibold tracking-tight text-slate-950">Top Revenue Gadgets</h2>
          </div>
          <p className="text-xs text-slate-500">Best-performing SKUs in selected period</p>

          <div className="mt-4 divide-y divide-slate-100">
            {topProducts.length === 0 ? (
              <p className="py-6 text-xs text-slate-400">No sales in this timeframe yet.</p>
            ) : (
              topProducts.map((tp, idx) => (
                <div key={tp.sku} className="flex items-center justify-between py-3 text-xs">
                  <div className="min-w-0 pr-3">
                    <div className="truncate font-medium text-slate-900">
                      #{idx + 1} {tp.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {tp.sku} • {tp.units} unit(s) sold
                    </div>
                  </div>
                  <span className="font-semibold tracking-tight text-slate-950 shrink-0">
                    {formatLKR(tp.revenue)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Low Stock Restock Watchlist */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-slate-950">Restock Watchlist</h2>
              <p className="text-xs text-slate-500">Items with ≤10 units in stock</p>
            </div>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
            >
              Restock <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-4 divide-y divide-slate-100">
            {lowStockProducts.slice(0, 6).map((prod) => (
              <div key={prod.id} className="flex items-center justify-between py-3 text-xs">
                <div className="min-w-0 pr-3">
                  <div className="truncate font-medium text-slate-900">{prod.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {prod.sku} • {prod.brandName}
                  </div>
                </div>
                {prod.stock === 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[10px] font-medium text-rose-700 shrink-0">
                    <AlertTriangle className="h-3 w-3" /> 0 LEFT
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-medium text-amber-800 shrink-0">
                    {prod.stock} left
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold tracking-tight text-slate-950">Latest Orders</h2>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
          >
            Open Full Order & POS Manager <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-400">
                <th className="pb-3 font-medium">Order ID</th>
                <th className="pb-3 font-medium">Customer</th>
                <th className="pb-3 font-medium">Location</th>
                <th className="pb-3 font-medium">Payment</th>
                <th className="pb-3 font-medium">Fulfillment</th>
                <th className="pb-3 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.slice(0, 6).map((order) => (
                <tr key={order.id} className="hover:bg-slate-50">
                  <td className="py-3 font-semibold tracking-tight text-slate-900">{order.orderNumber}</td>
                  <td className="py-3">
                    <div className="font-bold text-slate-800">{order.customerName}</div>
                    <div className="text-[11px] text-slate-400">{order.customerPhone}</div>
                  </td>
                  <td className="py-3 text-slate-600">
                    {order.city}, {order.district}
                  </td>
                  <td className="py-3">
                    <span className="rounded-lg bg-slate-100 px-2 py-1 font-bold text-slate-800">
                      {order.paymentMethod} ({order.paymentStatus})
                    </span>
                  </td>
                  <td className="py-3">
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-medium text-blue-700">
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 text-right font-semibold tracking-tight text-slate-950">
                    {formatLKR(order.totalAmount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
