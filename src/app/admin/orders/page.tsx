import React, { Suspense } from 'react';
import { prisma } from '@/lib/prisma';
import { AdminOrdersClient } from '@/components/admin/AdminOrdersClient';

export const dynamic = 'force-dynamic';

export default async function AdminOrdersPage() {
  const [orders, products] = await Promise.all([
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, sku: true, price: true, salePrice: true, stock: true },
    }),
  ]);

  const serializedOrders = orders.map((o) => ({
    ...o,
    createdAt: o.createdAt.toISOString(),
  }));

  const posProducts = products.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    unitPrice: p.salePrice ?? p.price,
    stock: p.stock,
  }));

  return (
    <Suspense fallback={<div className="p-8 text-xs text-slate-500">Loading order manager...</div>}>
      <AdminOrdersClient initialOrders={serializedOrders} posProducts={posProducts} />
    </Suspense>
  );
}
