import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const entries = await prisma.waitlistEntry.findMany({
    include: {
      product: { select: { id: true, name: true, sku: true, stock: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ entries });
}

export async function POST(req: NextRequest) {
  try {
    const { productId, email, phone } = await req.json();
    if (!productId || !email) {
      return NextResponse.json({ error: 'Product and email are required.' }, { status: 400 });
    }
    const entry = await prisma.waitlistEntry.create({
      data: { productId, email: email.trim(), phone: phone?.trim() || null },
    });
    return NextResponse.json({ entry }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Unable to join waitlist.' }, { status: 500 });
  }
}
