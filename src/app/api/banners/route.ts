import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const banners = await prisma.banner.findMany({ orderBy: { sortOrder: 'asc' } });
  return NextResponse.json({ banners });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const banner = await prisma.banner.create({
      data: {
        title: body.title,
        subtitle: body.subtitle || '',
        badgeText: body.badgeText || 'FEATURED PROMOTION',
        ctaText: body.ctaText || 'Shop Now',
        ctaLink: body.ctaLink || '/shop',
        imageUrl:
          body.imageUrl ||
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
        bgGradient: body.bgGradient || 'from-slate-950 via-blue-950 to-indigo-950',
        sortOrder: Number(body.sortOrder ?? 5),
        isActive: true,
      },
    });
    return NextResponse.json({ banner }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to create banner' }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const banner = await prisma.banner.update({
      where: { id: body.id },
      data: {
        ...(body.isActive !== undefined ? { isActive: Boolean(body.isActive) } : {}),
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.subtitle !== undefined ? { subtitle: body.subtitle } : {}),
        ...(body.badgeText !== undefined ? { badgeText: body.badgeText } : {}),
        ...(body.ctaText !== undefined ? { ctaText: body.ctaText } : {}),
        ...(body.ctaLink !== undefined ? { ctaLink: body.ctaLink } : {}),
        ...(body.imageUrl !== undefined ? { imageUrl: body.imageUrl } : {}),
        ...(body.bgGradient !== undefined ? { bgGradient: body.bgGradient } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: Number(body.sortOrder) } : {}),
      },
    });
    return NextResponse.json({ banner });
  } catch {
    return NextResponse.json({ error: 'Failed to update banner' }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Missing banner id' }, { status: 400 });
    await prisma.banner.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete banner' }, { status: 400 });
  }
}
