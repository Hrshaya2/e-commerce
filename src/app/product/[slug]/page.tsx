import React from 'react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { ProductDetailClient } from '@/components/storefront/ProductDetailClient';

export const dynamic = 'force-dynamic';

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      brand: true,
      category: true,
      variants: true,
      reviews: { where: { approved: true }, orderBy: { createdAt: 'desc' } },
    },
  });

  if (!product) {
    notFound();
  }

  const [companionProduct, relatedProducts] = await Promise.all([
    prisma.product.findFirst({
      where: {
        slug: 'baseus-gan5-pro-65w-charger',
        NOT: { id: product.id },
      },
      include: { brand: true, category: true },
    }),
    prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        NOT: { id: product.id },
      },
      include: { brand: true, category: true },
      take: 4,
    }),
  ]);

  const serializedProduct = {
    ...product,
    reviews: product.reviews.map((r) => ({
      ...r,
      createdAt: r.createdAt.toISOString(),
    })),
  };

  return (
    <ProductDetailClient
      product={serializedProduct}
      companionProduct={companionProduct}
      relatedProducts={relatedProducts}
    />
  );
}
