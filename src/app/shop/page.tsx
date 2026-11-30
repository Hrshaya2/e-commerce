import React from 'react';
import { prisma } from '@/lib/prisma';
import { ShopCatalogClient } from '@/components/storefront/ShopCatalogClient';

export const dynamic = 'force-dynamic';

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; brand?: string; q?: string; flash?: string }>;
}) {
  const params = await searchParams;

  const [products, categories, brands] = await Promise.all([
    prisma.product.findMany({
      include: { brand: true, category: true },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
    }),
    prisma.category.findMany({ orderBy: { sortOrder: 'asc' } }),
    prisma.brand.findMany({ orderBy: { name: 'asc' } }),
  ]);

  return (
    <ShopCatalogClient
      initialProducts={products}
      categories={categories}
      brands={brands}
      initialCategory={params.category || ''}
      initialBrand={params.brand || ''}
      initialQuery={params.q || ''}
      initialFlash={params.flash === 'true'}
    />
  );
}
