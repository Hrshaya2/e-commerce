import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { parseJsonSafe } from '@/lib/format';

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q')?.trim() || '';
  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const products = await prisma.product.findMany({
    where: {
      OR: [
        { name: { contains: q } },
        { sku: { contains: q } },
        { shortDescription: { contains: q } },
        { brand: { name: { contains: q } } },
        { category: { name: { contains: q } } },
      ],
    },
    include: {
      brand: { select: { name: true } },
      category: { select: { name: true, slug: true } },
    },
    take: 8,
    orderBy: [{ stock: 'desc' }, { isFeatured: 'desc' }],
  });

  const results = products.map((p) => {
    const imgs = parseJsonSafe<string[]>(p.images, []);
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      sku: p.sku,
      price: p.price,
      salePrice: p.salePrice,
      stock: p.stock,
      image: imgs[0] || '',
      brandName: p.brand.name,
      categoryName: p.category.name,
    };
  });

  return NextResponse.json({ results });
}
