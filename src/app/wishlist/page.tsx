import React from 'react';
import { prisma } from '@/lib/prisma';
import { WishlistClient } from '@/components/storefront/WishlistClient';

export const dynamic = 'force-dynamic';

export default async function WishlistPage() {
  const products = await prisma.product.findMany({
    include: { brand: true, category: true },
    orderBy: { createdAt: 'desc' },
  });

  return <WishlistClient allProducts={products} />;
}
