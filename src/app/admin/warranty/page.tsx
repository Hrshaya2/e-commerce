import React from 'react';
import { prisma } from '@/lib/prisma';
import { AdminWarrantyClient } from '@/components/admin/AdminWarrantyClient';

export const dynamic = 'force-dynamic';

export default async function AdminWarrantyPage() {
  const [claims, waitlistEntries] = await Promise.all([
    prisma.warrantyClaim.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.waitlistEntry.findMany({
      include: { product: { select: { name: true, sku: true, stock: true } } },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return <AdminWarrantyClient initialClaims={claims} waitlistEntries={waitlistEntries} />;
}
