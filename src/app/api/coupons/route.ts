import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  return NextResponse.json({ coupons });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const coupon = await prisma.coupon.create({
      data: {
        code: String(body.code).trim().toUpperCase(),
        description: body.description || '',
        discountType: body.discountType || 'PERCENTAGE',
        discountValue: Number(body.discountValue),
        minOrderAmount: Number(body.minOrderAmount || 0),
        maxDiscount: body.maxDiscount ? Number(body.maxDiscount) : null,
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        isActive: true,
      },
    });
    return NextResponse.json({ coupon }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create coupon';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const coupon = await prisma.coupon.update({
      where: { id: body.id },
      data: {
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
        ...(body.discountValue !== undefined ? { discountValue: Number(body.discountValue) } : {}),
        ...(body.minOrderAmount !== undefined
          ? { minOrderAmount: Number(body.minOrderAmount) }
          : {}),
        ...(body.maxDiscount !== undefined
          ? { maxDiscount: body.maxDiscount ? Number(body.maxDiscount) : null }
          : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
      },
    });
    return NextResponse.json({ coupon });
  } catch {
    return NextResponse.json({ error: 'Failed to update coupon' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing coupon id' }, { status: 400 });
    await prisma.coupon.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete coupon' }, { status: 400 });
  }
}
