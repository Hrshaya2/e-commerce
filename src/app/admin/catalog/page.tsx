import React from 'react';
import { prisma } from '@/lib/prisma';
import { AdminCatalogClient } from '@/components/admin/AdminCatalogClient';

export const dynamic = 'force-dynamic';

export default async function AdminCatalogPage() {
  const [categories, brands] = await Promise.all([
    prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { sortOrder: 'asc' },
    }),
    prisma.brand.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    }),
  ]);

  return <AdminCatalogClient initialCategories={categories} initialBrands={brands} />;
}
