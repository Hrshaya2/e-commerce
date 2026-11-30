import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const products = await prisma.product.findMany({
    include: {
      brand: true,
      category: true,
      variants: true,
      _count: { select: { waitlistEntries: true, reviews: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      sku,
      shortDescription,
      description,
      price,
      salePrice,
      costPrice,
      stock,
      warrantyMonths,
      bnplEligible,
      isFeatured,
      isFlashDeal,
      categoryId,
      brandId,
      images,
      imageUrl,
      specs,
    } = body;

    if (!name || !sku || !price || !categoryId || !brandId) {
      return NextResponse.json(
        { error: 'Name, SKU, price, category, and brand are required.' },
        { status: 400 }
      );
    }

    const baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const product = await prisma.product.create({
      data: {
        name,
        slug,
        sku,
        shortDescription: shortDescription || name,
        description: description || shortDescription || name,
        price: Number(price),
        salePrice: salePrice ? Number(salePrice) : null,
        costPrice: costPrice ? Number(costPrice) : null,
        stock: Number(stock ?? 10),
        warrantyMonths: Number(warrantyMonths ?? 12),
        bnplEligible: Boolean(bnplEligible ?? true),
        isFeatured: Boolean(isFeatured ?? false),
        isFlashDeal: Boolean(isFlashDeal ?? false),
        flashDealEndsAt: isFlashDeal ? new Date(Date.now() + 48 * 3600 * 1000) : null,
        categoryId,
        brandId,
        images: JSON.stringify(
          Array.isArray(images) && images.length > 0
            ? images
            : imageUrl
              ? [imageUrl]
              : [
                  'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
                ]
        ),
        specs: typeof specs === 'string' ? specs : JSON.stringify(specs || {}),
      },
      include: { brand: true, category: true },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create product';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
