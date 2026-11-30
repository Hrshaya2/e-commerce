import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim() || '';
  if (!q) {
    return NextResponse.json({ matches: [] });
  }

  const items = await prisma.orderItem.findMany({
    where: {
      OR: [
        { serialNumber: { contains: q } },
        { sku: { contains: q } },
        { order: { orderNumber: { contains: q.toUpperCase() } } },
        { order: { customerPhone: { contains: q } } },
      ],
    },
    include: {
      order: {
        select: {
          orderNumber: true,
          customerName: true,
          customerPhone: true,
          status: true,
          createdAt: true,
        },
      },
    },
    take: 10,
    orderBy: { order: { createdAt: 'desc' } },
  });

  const now = Date.now();
  const matches = items.map((item) => {
    const purchaseDate = new Date(item.order.createdAt);
    const expiryDate = new Date(purchaseDate);
    expiryDate.setMonth(expiryDate.getMonth() + item.warrantyMonths);
    const daysLeft = Math.ceil((expiryDate.getTime() - now) / (1000 * 3600 * 24));

    return {
      orderItemId: item.id,
      orderNumber: item.order.orderNumber,
      customerName: item.order.customerName,
      customerPhone: item.order.customerPhone,
      orderStatus: item.order.status,
      productName: item.productName,
      variantName: item.variantName,
      sku: item.sku,
      serialNumber: item.serialNumber,
      warrantyMonths: item.warrantyMonths,
      purchaseDate: purchaseDate.toISOString(),
      expiryDate: expiryDate.toISOString(),
      isValid: daysLeft >= 0 && item.order.status !== 'CANCELLED',
      daysLeft,
    };
  });

  return NextResponse.json({ matches });
}
