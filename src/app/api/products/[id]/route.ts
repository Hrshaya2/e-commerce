import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = body.name;
    if (body.sku !== undefined) data.sku = body.sku;
    if (body.categoryId !== undefined) data.categoryId = body.categoryId;
    if (body.brandId !== undefined) data.brandId = body.brandId;
    if (body.shortDescription !== undefined) data.shortDescription = body.shortDescription;
    if (body.description !== undefined) data.description = body.description;
    if (body.price !== undefined) data.price = Number(body.price);
    if (body.salePrice !== undefined)
      data.salePrice =
        body.salePrice === null || body.salePrice === '' ? null : Number(body.salePrice);
    if (body.costPrice !== undefined)
      data.costPrice =
        body.costPrice === null || body.costPrice === '' ? null : Number(body.costPrice);
    if (body.stock !== undefined) data.stock = Number(body.stock);
    if (body.warrantyMonths !== undefined) data.warrantyMonths = Number(body.warrantyMonths);
    if (body.bnplEligible !== undefined) data.bnplEligible = Boolean(body.bnplEligible);
    if (body.isFeatured !== undefined) data.isFeatured = Boolean(body.isFeatured);
    if (body.isFlashDeal !== undefined) {
      data.isFlashDeal = Boolean(body.isFlashDeal);
      if (body.isFlashDeal) {
        data.flashDealEndsAt = new Date(Date.now() + 48 * 3600 * 1000);
      }
    }
    if (Array.isArray(body.images) && body.images.length > 0) {
      data.images = JSON.stringify(body.images);
    } else if (body.imageUrl) {
      data.images = JSON.stringify([body.imageUrl]);
    }
    if (body.specs !== undefined) {
      data.specs = typeof body.specs === 'string' ? body.specs : JSON.stringify(body.specs);
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (Array.isArray(body.variants)) {
        await tx.productVariant.deleteMany({ where: { productId: id } });
        if (body.variants.length > 0) {
          await tx.productVariant.createMany({
            data: body.variants.map(
              (v: {
                name: string;
                colorHex?: string;
                sku: string;
                priceDelta?: number;
                stock?: number;
              }) => ({
                productId: id,
                name: v.name,
                colorHex: v.colorHex || '#111827',
                sku: v.sku,
                priceDelta: Number(v.priceDelta || 0),
                stock: Number(v.stock ?? 10),
              })
            ),
          });
        }
      }

      return tx.product.update({
        where: { id },
        data,
        include: {
          brand: { select: { id: true, name: true } },
          category: { select: { id: true, name: true } },
          variants: true,
          _count: { select: { waitlistEntries: true, reviews: true } },
        },
      });
    });

    if (typeof data.stock === 'number' && data.stock > 0) {
      await prisma.waitlistEntry.updateMany({
        where: { productId: id, notified: false },
        data: { notified: true },
      });
    }

    return NextResponse.json({ product: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update product';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Cannot delete product linked to existing orders';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
