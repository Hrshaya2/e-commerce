import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const [pendingOrders, outOfStock, openClaims] = await Promise.all([
    prisma.order.count({ where: { status: { in: ['PENDING', 'CONFIRMED', 'PACKED'] } } }),
    prisma.product.count({ where: { stock: { lte: 5 } } }),
    prisma.warrantyClaim.count({ where: { NOT: { status: { in: ['RESOLVED', 'REJECTED'] } } } }),
  ]);

  return NextResponse.json({ pendingOrders, outOfStock, openClaims });
}
