'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { formatLKR } from '@/lib/format';
import { SRI_LANKA_DISTRICTS } from '@/lib/sri-lanka';
import {
  Barcode,
  CheckCircle2,
  Download,
  MessageCircle,
  Plus,
  Printer,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';

interface OrderItemRow {
  id: string;
  productId: string;
  productName: string;
  variantName: string | null;
  sku: string;
  quantity: number;
  unitPrice: number;
  warrantyMonths: number;
  serialNumber: string | null;
}

interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine: string;
  city: string;
  district: string;
  notes: string | null;
  subtotal: number;
  shippingFee: number;
  discountAmount: number;
  codFee: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  bnplReference: string | null;
  bankSlipNote: string | null;
  status: string;
  courierName: string | null;
  trackingNumber: string | null;
  createdAt: string;
  items: OrderItemRow[];
}

interface PosProductOption {
  id: string;
  name: string;
  sku: string;
  unitPrice: number;
  stock: number;
}

const NEXT_STAGE_MAP: Record<string, { next: string; label: string }> = {
  PENDING: { next: 'CONFIRMED', label: 'Confirm Order →' },
  CONFIRMED: { next: 'PACKED', label: 'Mark Packed →' },
  PACKED: { next: 'SHIPPED', label: 'Mark Shipped →' },
  SHIPPED: { next: 'DELIVERED', label: 'Mark Delivered ✓' },
};

export function AdminOrdersClient({
  initialOrders,
  posProducts,
}: {
  initialOrders: AdminOrderRow[];
  posProducts: PosProductOption[];
}) {
  const searchParams = useSearchParams();
  const [orders, setOrders] = useState<AdminOrderRow[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [paymentFilter, setPaymentFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [waybillOrder, setWaybillOrder] = useState<AdminOrderRow | null>(null);
  const [serialModalOrder, setSerialModalOrder] = useState<AdminOrderRow | null>(null);
  const [serialInputs, setSerialInputs] = useState<Record<string, string>>({});
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Walk-in / WhatsApp POS Modal
  const [posOpen, setPosOpen] = useState(false);
  const [posCustomerName, setPosCustomerName] = useState('');
  const [posCustomerPhone, setPosCustomerPhone] = useState('');
  const [posDistrict, setPosDistrict] = useState('Colombo');
  const [posCity, setPosCity] = useState('Mount Lavinia');
  const [posAddress, setPosAddress] = useState('Walk-in Showroom Pickup — 322E Galle Rd');
  const [posPayment, setPosPayment] = useState('POS_CASH');
  const [posDiscount, setPosDiscount] = useState('0');
  const [posFreeShipping, setPosFreeShipping] = useState(true);
  const [posSelectedProductId, setPosSelectedProductId] = useState(posProducts[0]?.id || '');
  const [posCart, setPosCart] = useState<
    Array<{ productId: string; name: string; sku: string; unitPrice: number; quantity: number; maxStock: number }>
  >([]);
  const [posSubmitting, setPosSubmitting] = useState(false);
  const [posError, setPosError] = useState('');

  useEffect(() => {
    if (searchParams.get('pos') === 'open') {
      setPosOpen(true);
    }
  }, [searchParams]);

  const filtered = orders.filter((o) => {
    if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
    if (paymentFilter !== 'ALL' && o.paymentMethod !== paymentFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const hay = `${o.orderNumber} ${o.customerName} ${o.customerPhone} ${o.city} ${o.district} ${
        o.trackingNumber || ''
      } ${o.items.map((i) => i.sku + ' ' + (i.serialNumber || '')).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const updateOrder = async (id: string, patch: Record<string, unknown>) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (res.ok && data.order) {
        setOrders((prev) =>
          prev.map((o) => (o.id === id ? { ...data.order, createdAt: o.createdAt } : o))
        );
      }
    } finally {
      setUpdatingId(null);
    }
  };

  const openSerialModal = (order: AdminOrderRow) => {
    const map: Record<string, string> = {};
    order.items.forEach((it) => {
      map[it.id] = it.serialNumber || '';
    });
    setSerialInputs(map);
    setSerialModalOrder(order);
  };

  const saveSerials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!serialModalOrder) return;
    await updateOrder(serialModalOrder.id, { itemSerials: serialInputs });
    setSerialModalOrder(null);
  };

  const buildWhatsAppLink = (order: AdminOrderRow) => {
    const digits = order.customerPhone.replace(/\D/g, '');
    const intl = digits.startsWith('0') ? `94${digits.slice(1)}` : digits;
    const msg =
      order.status === 'SHIPPED' && order.trackingNumber
        ? `Hi ${order.customerName}! Your ElectroDealz.lk order *${order.orderNumber}* has been dispatched via *${
            order.courierName || 'Express Courier'
          }* (Tracking #: *${order.trackingNumber}*). Total: ${formatLKR(order.totalAmount)}.`
        : `Hi ${order.customerName}! Update on your ElectroDealz.lk order *${order.orderNumber}*: Status is now *${order.status}* (${order.paymentMethod} - ${formatLKR(
            order.totalAmount
          )}). Thank you for shopping with us!`;
    return `https://wa.me/${intl}?text=${encodeURIComponent(msg)}`;
  };

  const exportOrdersCsv = () => {
    const headers = [
      'OrderID',
      'Customer',
      'Phone',
      'Address',
      'City',
      'District',
      'Items',
      'PaymentMethod',
      'PaymentStatus',
      'Status',
      'Courier',
      'TrackingNumber',
      'TotalLKR',
    ];
    const rows = filtered.map((o) => [
      o.orderNumber,
      `"${o.customerName}"`,
      o.customerPhone,
      `"${o.addressLine}"`,
      `"${o.city}"`,
      o.district,
      `"${o.items.map((i) => `${i.quantity}x ${i.sku}`).join('; ')}"`,
      o.paymentMethod,
      o.paymentStatus,
      o.status,
      `"${o.courierName || ''}"`,
      `"${o.trackingNumber || ''}"`,
      o.totalAmount,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `electrodealz-orders.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // POS Cart helpers
  const addPosProduct = () => {
    const prod = posProducts.find((p) => p.id === posSelectedProductId);
    if (!prod || prod.stock <= 0) return;
    const existing = posCart.find((c) => c.productId === prod.id);
    if (existing) {
      setPosCart(
        posCart.map((c) =>
          c.productId === prod.id
            ? { ...c, quantity: Math.min(c.quantity + 1, prod.stock) }
            : c
        )
      );
    } else {
      setPosCart([
        ...posCart,
        {
          productId: prod.id,
          name: prod.name,
          sku: prod.sku,
          unitPrice: prod.unitPrice,
          quantity: 1,
          maxStock: prod.stock,
        },
      ]);
    }
  };

  const posSubtotal = posCart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const posGrandTotal = Math.max(0, posSubtotal - Number(posDiscount || 0));

  const submitPosOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (posCart.length === 0) {
      setPosError('Add at least one gadget to the POS order.');
      return;
    }
    setPosSubmitting(true);
    setPosError('');
    try {
      const isWalkIn = posPayment === 'POS_CASH';
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: posCustomerName || 'Walk-in Showroom Customer',
          customerPhone: posCustomerPhone || '0770000000',
          customerEmail: 'pos@electrodealz.lk',
          addressLine: posAddress,
          city: posCity,
          district: posDistrict,
          paymentMethod: posPayment,
          customDiscount: Number(posDiscount || 0),
          freeShippingOverride: posFreeShipping,
          overridePaymentStatus: isWalkIn ? 'PAID' : undefined,
          overrideStatus: isWalkIn ? 'DELIVERED' : 'CONFIRMED',
          items: posCart.map((c) => ({ productId: c.productId, quantity: c.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPosError(data.error || 'Failed to create POS order');
        return;
      }
      setOrders([{ ...data.order, createdAt: new Date().toISOString() }, ...orders]);
      setPosCart([]);
      setPosCustomerName('');
      setPosCustomerPhone('');
      setPosDiscount('0');
      setPosOpen(false);
    } finally {
      setPosSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-950">
            Orders, Walk-in POS & Courier Fulfillment
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Create showroom/WhatsApp orders, assign hardware serial numbers, send WhatsApp tracking &
            print waybills
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exportOrdersCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => setPosOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-medium text-white shadow-sm hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" /> New Walk-in / WhatsApp Order
          </button>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="no-print grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-6">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Order #, Customer, Phone, SKU, Serial #, or Tracking #..."
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-xs focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800"
          >
            <option value="ALL">All Payment Methods</option>
            <option value="KOKO">Koko BNPL</option>
            <option value="MINTPAY">Mintpay BNPL</option>
            <option value="PAYZY">Payzy BNPL</option>
            <option value="COD">Cash on Delivery (COD)</option>
            <option value="BANK_TRANSFER">Bank Slip Transfer</option>
            <option value="POS_CASH">Walk-in Showroom POS</option>
            <option value="CARD">Visa / MasterCard</option>
          </select>
        </div>

        <div className="md:col-span-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800"
          >
            <option value="ALL">All Fulfillment Stages ({orders.length})</option>
            {['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map((st) => (
              <option key={st} value={st}>
                Stage: {st}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders List */}
      <div className="no-print space-y-4">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-xs text-slate-500">
            No orders match your search or selected filters.
          </div>
        ) : (
          filtered.map((order) => {
            const nextAction = NEXT_STAGE_MAP[order.status];
            return (
              <div
                key={order.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-semibold tracking-tight text-slate-950">
                        {order.orderNumber}
                      </span>
                      <span
                        className={`rounded-lg px-2.5 py-0.5 text-[11px] font-medium ${
                          order.status === 'CANCELLED'
                            ? 'bg-rose-100 text-rose-700'
                            : order.status === 'DELIVERED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-blue-50 text-blue-700'
                        }`}
                      >
                        {order.status}
                      </span>
                      <span className="rounded-lg bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                        {order.paymentMethod} • {order.paymentStatus}
                      </span>
                      {order.bnplReference && (
                        <span className="rounded-lg bg-pink-50 px-2.5 py-0.5 text-[11px] font-bold text-pink-700">
                          {order.bnplReference}
                        </span>
                      )}
                      {order.bankSlipNote && (
                        <span className="rounded-lg bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700">
                          Slip: {order.bankSlipNote}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">
                      <strong>{order.customerName}</strong> ({order.customerPhone}) —{' '}
                      {order.addressLine}, {order.city} ({order.district})
                    </p>
                  </div>

                  {/* Quick Action Toolbar */}
                  <div className="flex flex-wrap items-center gap-2">
                    {nextAction && (
                      <button
                        type="button"
                        onClick={() => updateOrder(order.id, { status: nextAction.next })}
                        className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> {nextAction.label}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openSerialModal(order)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
                      title="Assign Hardware Serial / IMEI Numbers"
                    >
                      <Barcode className="h-3.5 w-3.5 text-indigo-600" /> S/N Warranty
                    </button>

                    <a
                      href={buildWhatsAppLink(order)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Buyer
                    </a>

                    <button
                      type="button"
                      onClick={() => setWaybillOrder(order)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                    >
                      <Printer className="h-3.5 w-3.5" /> Waybill
                    </button>

                    {order.status !== 'CANCELLED' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (
                            confirm(
                              `Cancel order ${order.orderNumber} and automatically restore item stock?`
                            )
                          ) {
                            updateOrder(order.id, { status: 'CANCELLED' });
                          }
                        }}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        title="Cancel & Restore Stock"
                      >
                        <RotateCcw className="h-3.5 w-3.5" /> Cancel
                      </button>
                    )}
                  </div>
                </div>

                {/* Line Items Summary Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-50 px-4 py-2.5 text-xs">
                  <div className="flex flex-wrap gap-3">
                    {order.items.map((it) => (
                      <span key={it.id} className="font-semibold text-slate-700">
                        {it.quantity}× {it.productName}
                        {it.serialNumber ? (
                          <span className="ml-1 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                            S/N: {it.serialNumber}
                          </span>
                        ) : (
                          <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            No S/N
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                  <div className="text-sm font-semibold tracking-tight text-slate-950">
                    Total: {formatLKR(order.totalAmount)}
                  </div>
                </div>

                {/* Fulfillment Dropdowns */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 text-xs">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      Fulfillment Stage
                    </label>
                    <select
                      value={order.status}
                      onChange={(e) => updateOrder(order.id, { status: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold text-slate-900"
                    >
                      {['PENDING', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map(
                        (s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      Payment Status
                    </label>
                    <select
                      value={order.paymentStatus}
                      onChange={(e) => updateOrder(order.id, { paymentStatus: e.target.value })}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold text-slate-900"
                    >
                      {['PENDING', 'SLIP_UPLOADED', 'PAID', 'FAILED', 'REFUNDED'].map((ps) => (
                        <option key={ps} value={ps}>
                          {ps}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      Courier Partner
                    </label>
                    <input
                      type="text"
                      list="sl-couriers"
                      defaultValue={order.courierName || ''}
                      placeholder="Prompt Xpress / Domex"
                      onBlur={(e) => {
                        if (e.target.value !== (order.courierName || '')) {
                          updateOrder(order.id, { courierName: e.target.value });
                        }
                      }}
                      className="w-full rounded-xl border border-slate-200 px-3 py-2"
                    />
                    <datalist id="sl-couriers">
                      <option value="Prompt Xpress" />
                      <option value="Domex Courier" />
                      <option value="Certis Lanka" />
                      <option value="Colombo Express Rider" />
                      <option value="Showroom Pickup" />
                    </datalist>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1">
                      Waybill / Tracking #
                    </label>
                    <div className="relative">
                      <Truck className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        defaultValue={order.trackingNumber || ''}
                        placeholder="PX-SL-992841"
                        onBlur={(e) => {
                          if (e.target.value !== (order.trackingNumber || '')) {
                            updateOrder(order.id, { trackingNumber: e.target.value });
                          }
                        }}
                        className="w-full rounded-xl border border-slate-200 py-2 pl-8 pr-3 font-semibold uppercase"
                      />
                    </div>
                  </div>
                </div>

                {updatingId === order.id && (
                  <div className="text-[11px] font-bold text-blue-600">Syncing order update...</div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Serial Number / IMEI Assignment Modal */}
      {serialModalOrder && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-semibold tracking-tight text-slate-950">
                  Assign Hardware Serial / IMEI Numbers
                </h2>
                <p className="text-[11px] text-slate-500">
                  Order {serialModalOrder.orderNumber} — Enables instant digital warranty lookup!
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSerialModalOrder(null)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={saveSerials} className="space-y-3">
              {serialModalOrder.items.map((item) => (
                <div key={item.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                  <div className="font-medium text-slate-900">
                    {item.quantity}× {item.productName}
                  </div>
                  <div className="text-[11px] text-slate-500 mb-2">
                    SKU: {item.sku} • {item.warrantyMonths} Months Direct Warranty
                  </div>
                  <input
                    type="text"
                    value={serialInputs[item.id] || ''}
                    onChange={(e) =>
                      setSerialInputs({ ...serialInputs, [item.id]: e.target.value })
                    }
                    placeholder="Scan or type box Serial / IMEI (e.g. SN-ANK-90421)"
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs uppercase focus:border-blue-500 focus:outline-none"
                  />
                </div>
              ))}

              <button
                type="submit"
                className="w-full rounded-xl bg-blue-600 py-3 font-medium text-white hover:bg-blue-700"
              >
                Save Serial Numbers to Warranty Registry
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Walk-in Showroom / WhatsApp Manual Order POS Modal */}
      {posOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-emerald-600" />
                <div>
                  <h2 className="text-base font-semibold tracking-tight text-slate-950">
                    Walk-in Showroom POS / WhatsApp Order Creator
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Deducts live inventory and generates an official warranty invoice immediately
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPosOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {posError && (
              <div className="rounded-xl bg-rose-50 px-3 py-2 font-bold text-rose-700">
                {posError}
              </div>
            )}

            <form onSubmit={submitPosOrder} className="space-y-4">
              {/* Item Selector */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <label className="block font-medium text-slate-800">
                  1. Add Gadgets from Live Stock
                </label>
                <div className="flex gap-2">
                  <select
                    value={posSelectedProductId}
                    onChange={(e) => setPosSelectedProductId(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 font-bold"
                  >
                    {posProducts
                      .filter((p) => p.stock > 0)
                      .map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {formatLKR(p.unitPrice)} ({p.stock} in stock)
                        </option>
                      ))}
                  </select>
                  <button
                    type="button"
                    onClick={addPosProduct}
                    className="rounded-xl bg-slate-900 px-4 py-2 font-medium text-white hover:bg-blue-600"
                  >
                    + Add Item
                  </button>
                </div>

                {posCart.length > 0 && (
                  <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white px-3">
                    {posCart.map((c) => (
                      <div key={c.productId} className="flex items-center justify-between py-2.5">
                        <div>
                          <div className="font-bold text-slate-900">{c.name}</div>
                          <div className="text-[11px] text-slate-500">
                            {formatLKR(c.unitPrice)} each
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min={1}
                            max={c.maxStock}
                            value={c.quantity}
                            onChange={(e) =>
                              setPosCart(
                                posCart.map((item) =>
                                  item.productId === c.productId
                                    ? { ...item, quantity: Number(e.target.value) }
                                    : item
                                )
                              )
                            }
                            className="w-14 rounded-lg border border-slate-200 px-2 py-1 text-center font-bold"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setPosCart(posCart.filter((i) => i.productId !== c.productId))
                            }
                            className="p-1 text-rose-500 hover:bg-rose-50 rounded"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Customer Details */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="font-bold text-slate-700">Customer Name *</label>
                  <input
                    type="text"
                    required
                    value={posCustomerName}
                    onChange={(e) => setPosCustomerName(e.target.value)}
                    placeholder="Walk-in Customer / WhatsApp Buyer"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">Phone / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={posCustomerPhone}
                    onChange={(e) => setPosCustomerPhone(e.target.value)}
                    placeholder="077 123 4567"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700">District</label>
                  <select
                    value={posDistrict}
                    onChange={(e) => setPosDistrict(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold"
                  >
                    {SRI_LANKA_DISTRICTS.map((d) => (
                      <option key={d.district} value={d.district}>
                        {d.district}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700">City</label>
                  <input
                    type="text"
                    required
                    value={posCity}
                    onChange={(e) => setPosCity(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700">Delivery Address / Pickup Note</label>
                  <input
                    type="text"
                    required
                    value={posAddress}
                    onChange={(e) => setPosAddress(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2"
                  />
                </div>
              </div>

              {/* Payment + Discount */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="font-bold text-slate-700">Payment Channel</label>
                  <select
                    value={posPayment}
                    onChange={(e) => setPosPayment(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 font-bold"
                  >
                    <option value="POS_CASH">Showroom Cash / Card (Instant Paid)</option>
                    <option value="KOKO">Koko QR / BNPL</option>
                    <option value="MINTPAY">Mintpay QR / BNPL</option>
                    <option value="COD">WhatsApp Cash on Delivery</option>
                    <option value="BANK_TRANSFER">WhatsApp Bank Transfer</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700">Custom Discount (LKR)</label>
                  <input
                    type="number"
                    min={0}
                    value={posDiscount}
                    onChange={(e) => setPosDiscount(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 font-bold"
                  />
                </div>
                <div className="flex items-end">
                  <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 font-bold text-slate-800 w-full">
                    <input
                      type="checkbox"
                      checked={posFreeShipping}
                      onChange={(e) => setPosFreeShipping(e.target.checked)}
                      className="h-4 w-4 accent-emerald-600"
                    />
                    Waive Shipping Fee
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-slate-900 px-5 py-3.5 text-white">
                <span className="font-bold">Net Payable Total</span>
                <span className="text-lg font-semibold tracking-tight">{formatLKR(posGrandTotal)}</span>
              </div>

              <button
                type="submit"
                disabled={posSubmitting}
                className="w-full rounded-xl bg-emerald-600 py-3 font-medium text-white hover:bg-emerald-700"
              >
                {posSubmitting ? 'Creating Order...' : 'Confirm & Issue Official Order'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Clean Printable Invoice / Courier Waybill Modal */}
      {waybillOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm print:static print:bg-white print:p-0">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-xs print:max-w-none print:rounded-none print:shadow-none">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <div className="text-base font-semibold tracking-tight text-slate-950">
                  ElectroDealz.lk — Official Waybill & Warranty Invoice
                </div>
                <div className="text-[11px] text-slate-500">
                  322E Galle Road, Mount Lavinia • Tel: +94 77 123 4567
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWaybillOrder(null)}
                className="no-print rounded-full p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <div className="text-[10px] font-bold uppercase text-slate-400">Deliver To</div>
                <div className="mt-0.5 font-medium text-slate-900">
                  {waybillOrder.customerName}
                </div>
                <div>{waybillOrder.addressLine}</div>
                <div>
                  {waybillOrder.city}, {waybillOrder.district}
                </div>
                <div className="font-bold mt-1">Tel: {waybillOrder.customerPhone}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-bold uppercase text-slate-400">Order ID</div>
                <div className="font-semibold tracking-tight text-sm text-slate-950">{waybillOrder.orderNumber}</div>
                {waybillOrder.trackingNumber && (
                  <div className="text-[11px] font-bold text-slate-600 mt-0.5">
                    Waybill: {waybillOrder.trackingNumber}
                  </div>
                )}
                <div className="mt-2 rounded-lg bg-slate-900 px-2.5 py-1.5 text-center font-medium text-white">
                  {waybillOrder.paymentMethod === 'COD'
                    ? `COLLECT COD: ${formatLKR(waybillOrder.totalAmount)}`
                    : `PREPAID (${waybillOrder.paymentMethod})`}
                </div>
              </div>
            </div>

            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-left text-[11px] text-slate-500">
                  <th className="py-2">Gadget / SKU / Serial</th>
                  <th className="py-2">Qty</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {waybillOrder.items.map((it) => (
                  <tr key={it.id}>
                    <td className="py-2">
                      <div className="font-bold text-slate-900">{it.productName}</div>
                      <div className="text-[10px] text-slate-500">
                        {it.sku} • {it.warrantyMonths}M Warranty
                        {it.serialNumber ? ` • S/N: ${it.serialNumber}` : ''}
                      </div>
                    </td>
                    <td className="py-2 font-bold">{it.quantity}</td>
                    <td className="py-2 text-right font-bold">
                      {formatLKR(it.unitPrice * it.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="space-y-1 border-t border-slate-200 pt-3">
              {waybillOrder.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Discount</span>
                  <span>-{formatLKR(waybillOrder.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Shipping + Handling</span>
                <span>{formatLKR(waybillOrder.shippingFee + waybillOrder.codFee)}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold tracking-tight text-slate-950 pt-1">
                <span>Grand Total</span>
                <span>{formatLKR(waybillOrder.totalAmount)}</span>
              </div>
            </div>

            <div className="no-print flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 rounded-xl bg-slate-900 py-2.5 font-medium text-white hover:bg-blue-600"
              >
                Print Invoice / Waybill
              </button>
              <button
                type="button"
                onClick={() => setWaybillOrder(null)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 font-bold text-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
