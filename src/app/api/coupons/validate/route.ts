import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const { code, subtotal } = await req.json();
    if (!code) {
      return NextResponse.json({ error: 'Enter a promo code.' }, { status: 400 });
    }
    const coupon = await prisma.coupon.findUnique({
      where: { code: String(code).trim().toUpperCase() },
    });

    if (!coupon || !coupon.isActive) {
      return NextResponse.json({ error: 'Invalid or expired promo code.' }, { status: 404 });
    }
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return NextResponse.json({ error: 'This promo code has expired.' }, { status: 400 });
    }
    if (Number(subtotal) < coupon.minOrderAmount) {
      return NextResponse.json(
        {
          error: `Minimum cart subtotal of LKR ${coupon.minOrderAmount.toLocaleString()} required for ${coupon.code}.`,
        },
        { status: 400 }
      );
    }

    let discountAmount =
      coupon.discountType === 'PERCENTAGE'
        ? Math.round((Number(subtotal) * coupon.discountValue) / 100)
        : coupon.discountValue;

    if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
      discountAmount = coupon.maxDiscount;
    }

    return NextResponse.json({
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountAmount,
      },
    });
  } catch {
    return NextResponse.json({ error: 'Failed to validate promo code.' }, { status: 500 });
  }
}
