import React from 'react';
import { prisma } from '@/lib/prisma';
import { AdminReviewsClient } from '@/components/admin/AdminReviewsClient';

export const dynamic = 'force-dynamic';

export default async function AdminReviewsPage() {
  const [reviews, products] = await Promise.all([
    prisma.review.findMany({
      include: { product: { select: { id: true, name: true, slug: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.findMany({
      select: { id: true, name: true, slug: true },
      orderBy: { name: 'asc' },
    }),
  ]);

  const serialized = reviews.map((r) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
  }));

  return <AdminReviewsClient initialReviews={serialized} products={products} />;
}
