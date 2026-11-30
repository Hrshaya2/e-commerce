import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { calculateShippingFee, COD_SURCHARGE } from '@/lib/sri-lanka';
import { parseJsonSafe } from '@/lib/format';

export async function GET() {
  const orders = await prisma.order.findMany({
    include: { items: true },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customerName,
      customerEmail,
      customerPhone,
      addressLine,
      city,
      district,
      notes,
      paymentMethod,
      bankSlipNote,
      couponCode,
      customDiscount,
      overridePaymentStatus,
      overrideStatus,
      items,
    } = body;

    if (!customerName || !customerPhone || !addressLine || !city || !district || !items?.length) {
      return NextResponse.json(
        { error: 'Please complete all shipping fields and ensure your cart is not empty.' },
        { status: 400 }
      );
    }

    let subtotal = 0;
    const preparedItems: Array<{
      productId: string;
      productName: string;
      productImage: string;
      variantName: string | null;
      sku: string;
      quantity: number;
      unitPrice: number;
      warrantyMonths: number;
    }> = [];

    for (const item of items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId },
        include: { variants: true },
      });

      if (!product) {
        return NextResponse.json({ error: `Product not found.` }, { status: 404 });
      }
      if (product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${product.name} (${product.stock} left).` },
          { status: 400 }
        );
      }

      const variant = item.variantId
        ? product.variants.find((v) => v.id === item.variantId)
        : undefined;
      const basePrice = product.salePrice ?? product.price;
      const unitPrice = basePrice + (variant?.priceDelta || 0);
      const imgs = parseJsonSafe<string[]>(product.images, []);

      subtotal += unitPrice * Number(item.quantity);
      preparedItems.push({
        productId: product.id,
        productName: product.name,
        productImage: imgs[0] || '',
        variantName: variant?.name || item.variantName || null,
        sku: variant?.sku || product.sku,
        quantity: Number(item.quantity),
        unitPrice,
        warrantyMonths: product.warrantyMonths,
      });
    }

    // Coupon validation
    let discountAmount = 0;
    let appliedCouponCode: string | null = null;
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: String(couponCode).trim().toUpperCase() },
      });
      if (coupon && coupon.isActive && subtotal >= coupon.minOrderAmount) {
        discountAmount =
          coupon.discountType === 'PERCENTAGE'
            ? Math.round((subtotal * coupon.discountValue) / 100)
            : coupon.discountValue;
        if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
          discountAmount = coupon.maxDiscount;
        }
        appliedCouponCode = coupon.code;
        await prisma.coupon.update({
          where: { id: coupon.id },
          data: { usageCount: { increment: 1 } },
        });
      }
    }

    if (customDiscount && Number(customDiscount) > 0) {
      discountAmount += Number(customDiscount);
    }

    const { fee: rawShippingFee } = calculateShippingFee(district, subtotal - discountAmount);
    const shippingFee = body.freeShippingOverride ? 0 : rawShippingFee;
    const codFee = paymentMethod === 'COD' ? COD_SURCHARGE : 0;
    const totalAmount = Math.max(0, subtotal - discountAmount + shippingFee + codFee);

    const isBnpl = ['KOKO', 'MINTPAY', 'PAYZY'].includes(paymentMethod);
    const isCard = paymentMethod === 'CARD' || paymentMethod === 'POS_CASH';

    const paymentStatus =
      overridePaymentStatus ||
      (isBnpl || isCard
        ? 'PAID'
        : paymentMethod === 'BANK_TRANSFER' && bankSlipNote
          ? 'SLIP_UPLOADED'
          : 'PENDING');

    const bnplReference = isBnpl
      ? `${paymentMethod}-TXN-${Math.floor(100000 + Math.random() * 900000)}`
      : null;

    const orderNumber = `ED-2026-${Math.floor(1004 + Math.random() * 8995)}`;

    const order = await prisma.$transaction(async (tx) => {
      const created = await tx.order.create({
        data: {
          orderNumber,
          customerName,
          customerEmail: customerEmail || 'guest@electrodealz.lk',
          customerPhone,
          addressLine,
          city,
          district,
          notes: notes || null,
          subtotal,
          shippingFee,
          discountAmount,
          codFee,
          totalAmount,
          couponCode: appliedCouponCode,
          paymentMethod,
          paymentStatus,
          bnplReference,
          bankSlipNote: bankSlipNote || null,
          status: overrideStatus || (isBnpl || isCard ? 'CONFIRMED' : 'PENDING'),
          items: {
            create: preparedItems,
          },
        },
        include: { items: true },
      });

      for (const item of preparedItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return created;
    });

    return NextResponse.json({ order }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Order creation failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
