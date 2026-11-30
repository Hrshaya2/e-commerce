import React from 'react';
import { prisma } from '@/lib/prisma';
import { AdminCustomersClient, CustomerCrmRow } from '@/components/admin/AdminCustomersClient';

export const dynamic = 'force-dynamic';

export default async function AdminCustomersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
  });

  const map = new Map<string, CustomerCrmRow>();

  for (const o of orders) {
    const cleanPhone = o.customerPhone.replace(/\s+/g, '');
    const key = cleanPhone || o.customerEmail.toLowerCase();
    const existing = map.get(key);

    const summary = {
      orderNumber: o.orderNumber,
      totalAmount: o.totalAmount,
      paymentMethod: o.paymentMethod,
      status: o.status,
      createdAt: o.createdAt.toISOString(),
    };

    if (!existing) {
      map.set(key, {
        key,
        name: o.customerName,
        phone: o.customerPhone,
        email: o.customerEmail,
        city: o.city,
        district: o.district,
        orderCount: o.status !== 'CANCELLED' ? 1 : 0,
        totalSpent: o.status !== 'CANCELLED' ? o.totalAmount : 0,
        lastOrderDate: o.createdAt.toISOString(),
        preferredPayment: o.paymentMethod,
        orders: [summary],
      });
    } else {
      if (o.status !== 'CANCELLED') {
        existing.orderCount += 1;
        existing.totalSpent += o.totalAmount;
      }
      existing.orders.push(summary);
    }
  }

  const customers = Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);

  return <AdminCustomersClient customers={customers} />;
}
