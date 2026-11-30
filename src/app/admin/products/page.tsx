import React, { Suspense } from 'react';
import { prisma } from '@/lib/prisma';
import { AdminProductsClient } from '@/components/admin/AdminProductsClient';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const [products, categories, brands] = await Promise.all([
    prisma.product.findMany({
      include: {
        brand: { select: { id: true, name: true } },
        category: { select: { id: true, name: true } },
        variants: true,
        _count: { select: { waitlistEntries: true, reviews: true } },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.category.findMany({ select: { id: true, name: true }, orderBy: { sortOrder: 'asc' } }),
    prisma.brand.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } }),
  ]);

  return (
    <Suspense fallback={<div className="p-8 text-xs text-slate-500">Loading inventory...</div>}>
      <AdminProductsClient
        initialProducts={products}
        categories={categories}
        brands={brands}
      />
    </Suspense>
  );
}
