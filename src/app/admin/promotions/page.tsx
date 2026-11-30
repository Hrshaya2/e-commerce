import React from 'react';
import { prisma } from '@/lib/prisma';
import { AdminPromotionsClient } from '@/components/admin/AdminPromotionsClient';

export const dynamic = 'force-dynamic';

export default async function AdminPromotionsPage() {
  const [coupons, banners] = await Promise.all([
    prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.banner.findMany({ orderBy: { sortOrder: 'asc' } }),
  ]);

  return <AdminPromotionsClient initialCoupons={coupons} initialBanners={banners} />;
}
