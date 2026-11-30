import React from 'react';
import { prisma } from '@/lib/prisma';
import { AdminDashboardClient } from '@/components/admin/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const [orders, products, openClaimsCount, waitlistCount] = await Promise.all([
    prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.findMany({
      include: { brand: { select: { name: true } } },
      orderBy: { stock: 'asc' },
    }),
    prisma.warrantyClaim.count({
      where: { NOT: { status: { in: ['RESOLVED', 'REJECTED'] } } },
    }),
    prisma.waitlistEntry.count({ where: { notified: false } }),
  ]);

  const serializedOrders = orders.map((o) => ({
    ...o,
    createdAt: o.createdAt.toISOString(),
  }));

  const serializedProducts = products.map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    price: p.price,
    salePrice: p.salePrice,
    costPrice: p.costPrice,
    stock: p.stock,
    brandName: p.brand.name,
  }));

  return (
    <AdminDashboardClient
      orders={serializedOrders}
      products={serializedProducts}
      openClaimsCount={openClaimsCount}
      waitlistCount={waitlistCount}
    />
  );
}
