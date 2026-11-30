import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const query = req.nextUrl.searchParams.get('q')?.trim();
  const claims = await prisma.warrantyClaim.findMany({
    where: query
      ? {
          OR: [
            { claimNumber: { contains: query.toUpperCase() } },
            { orderNumber: { contains: query.toUpperCase() } },
          ],
        }
      : undefined,
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ claims });
}

export async function POST(req: NextRequest) {
  try {
    const { orderNumber, customerName, customerPhone, productName, issueDescription } =
      await req.json();
    if (!orderNumber || !customerName || !customerPhone || !productName || !issueDescription) {
      return NextResponse.json({ error: 'All warranty claim fields are required.' }, { status: 400 });
    }
    const claimNumber = `WC-2026-${Math.floor(100 + Math.random() * 900)}`;
    const claim = await prisma.warrantyClaim.create({
      data: {
        claimNumber,
        orderNumber: orderNumber.trim().toUpperCase(),
        customerName,
        customerPhone,
        productName,
        issueDescription,
      },
    });
    return NextResponse.json({ claim }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to submit warranty claim.' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const { id, status, adminNotes } = await req.json();
    const claim = await prisma.warrantyClaim.update({
      where: { id },
      data: {
        ...(status ? { status } : {}),
        ...(adminNotes !== undefined ? { adminNotes } : {}),
      },
    });
    return NextResponse.json({ claim });
  } catch {
    return NextResponse.json({ error: 'Failed to update warranty claim.' }, { status: 400 });
  }
}
