import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const orderNumber = req.nextUrl.searchParams.get('orderNumber')?.trim().toUpperCase() || '';
  const contact = req.nextUrl.searchParams.get('contact')?.trim().toLowerCase() || '';

  if (!orderNumber) {
    return NextResponse.json({ error: 'Please enter your Order ID (e.g. ED-2026-1001).' }, { status: 400 });
  }

  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true },
  });

  if (!order) {
    return NextResponse.json({ error: 'No order found matching that Order ID.' }, { status: 404 });
  }

  if (contact) {
    const phoneMatch = order.customerPhone.replace(/\s+/g, '').includes(contact.replace(/\s+/g, ''));
    const emailMatch = order.customerEmail.toLowerCase() === contact;
    if (!phoneMatch && !emailMatch) {
      return NextResponse.json(
        { error: 'Phone number or email does not match this Order ID.' },
        { status: 403 }
      );
    }
  }

  return NextResponse.json({ order });
}
