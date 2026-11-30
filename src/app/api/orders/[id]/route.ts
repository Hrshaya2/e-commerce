import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!existing) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (body.status !== undefined) data.status = body.status;
    if (body.paymentStatus !== undefined) data.paymentStatus = body.paymentStatus;
    if (body.courierName !== undefined) data.courierName = body.courierName;
    if (body.trackingNumber !== undefined) data.trackingNumber = body.trackingNumber;
    if (body.notes !== undefined) data.notes = body.notes;

    const order = await prisma.$transaction(async (tx) => {
      // Restore stock automatically if cancelling an active order
      if (body.status === 'CANCELLED' && existing.status !== 'CANCELLED') {
        for (const item of existing.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      } else if (
        body.status &&
        body.status !== 'CANCELLED' &&
        existing.status === 'CANCELLED'
      ) {
        for (const item of existing.items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          });
        }
      }

      // Save item serial numbers if provided
      if (body.itemSerials && typeof body.itemSerials === 'object') {
        for (const [orderItemId, sn] of Object.entries(
          body.itemSerials as Record<string, string>
        )) {
          await tx.orderItem.update({
            where: { id: orderItemId },
            data: { serialNumber: sn?.trim() || null },
          });
        }
      }

      return tx.order.update({
        where: { id },
        data,
        include: { items: true },
      });
    });

    return NextResponse.json({ order });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update order';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
