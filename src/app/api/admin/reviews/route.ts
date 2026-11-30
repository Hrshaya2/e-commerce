import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const reviews = await prisma.review.findMany({
    include: { product: { select: { id: true, name: true, slug: true } } },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ reviews });
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, approved, verified } = await req.json();
    const review = await prisma.review.update({
      where: { id },
      data: {
        ...(approved !== undefined ? { approved: Boolean(approved) } : {}),
        ...(verified !== undefined ? { verified: Boolean(verified) } : {}),
      },
      include: { product: { select: { id: true, name: true, slug: true } } },
    });
    return NextResponse.json({ review });
  } catch {
    return NextResponse.json({ error: 'Failed to update review' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing review id' }, { status: 400 });
    await prisma.review.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete review' }, { status: 400 });
  }
}
