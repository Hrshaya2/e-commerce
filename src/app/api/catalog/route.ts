import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

const makeSlug = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export async function GET() {
  const [categories, brands] = await Promise.all([
    prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { sortOrder: 'asc' },
    }),
    prisma.brand.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' },
    }),
  ]);
  return NextResponse.json({ categories, brands });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (body.kind === 'category') {
      const slug = body.slug ? makeSlug(body.slug) : makeSlug(body.name);
      const category = await prisma.category.create({
        data: {
          name: body.name,
          slug,
          description: body.description || '',
          icon: body.icon || 'Watch',
          sortOrder: Number(body.sortOrder ?? 10),
        },
        include: { _count: { select: { products: true } } },
      });
      return NextResponse.json({ category }, { status: 201 });
    }

    if (body.kind === 'brand') {
      const slug = body.slug ? makeSlug(body.slug) : makeSlug(body.name);
      const brand = await prisma.brand.create({
        data: {
          name: body.name,
          slug,
          featured: Boolean(body.featured ?? true),
        },
        include: { _count: { select: { products: true } } },
      });
      return NextResponse.json({ brand }, { status: 201 });
    }

    return NextResponse.json({ error: 'Invalid catalog entity type' }, { status: 400 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to create catalog item';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    if (body.kind === 'category') {
      const category = await prisma.category.update({
        where: { id: body.id },
        data: {
          ...(body.name !== undefined ? { name: body.name } : {}),
          ...(body.description !== undefined ? { description: body.description } : {}),
          ...(body.icon !== undefined ? { icon: body.icon } : {}),
          ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
        },
        include: { _count: { select: { products: true } } },
      });
      return NextResponse.json({ category });
    }

    if (body.kind === 'brand') {
      const brand = await prisma.brand.update({
        where: { id: body.id },
        data: {
          ...(body.name !== undefined ? { name: body.name } : {}),
          ...(body.featured !== undefined ? { featured: Boolean(body.featured) } : {}),
        },
        include: { _count: { select: { products: true } } },
      });
      return NextResponse.json({ brand });
    }

    return NextResponse.json({ error: 'Invalid catalog entity type' }, { status: 400 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to update catalog item';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const kind = req.nextUrl.searchParams.get('kind');
    const id = req.nextUrl.searchParams.get('id');
    if (!kind || !id) {
      return NextResponse.json({ error: 'Missing kind or id' }, { status: 400 });
    }
    if (kind === 'category') {
      await prisma.category.delete({ where: { id } });
    } else if (kind === 'brand') {
      await prisma.brand.delete({ where: { id } });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: 'Cannot delete a category or brand that still has assigned products.' },
      { status: 400 }
    );
  }
}
