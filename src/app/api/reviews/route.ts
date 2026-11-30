import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const { productId, customerName, rating, comment } = await req.json();
    if (!productId || !customerName || !comment) {
      return NextResponse.json({ error: 'Name and review comment are required.' }, { status: 400 });
    }
    const numericRating = Math.min(5, Math.max(1, Number(rating || 5)));

    const review = await prisma.review.create({
      data: {
        productId,
        customerName,
        rating: numericRating,
        comment,
        verified: true,
      },
    });

    const agg = await prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { id: true },
    });

    await prisma.product.update({
      where: { id: productId },
      data: {
        rating: Number((agg._avg.rating || 5).toFixed(1)),
        reviewCount: agg._count.id,
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to submit review.' }, { status: 500 });
  }
}
