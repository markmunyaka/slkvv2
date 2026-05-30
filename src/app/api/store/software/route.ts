import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/store/software?slug=numgen-pro (optional slug filter)
export async function GET(request: NextRequest) {
  try {
    const slug = request.nextUrl.searchParams.get('slug');

    if (slug) {
      const product = await prisma.softwareProduct.findUnique({ where: { slug } });
      if (!product) {
        return NextResponse.json({ ok: false, error: 'Product not found' }, { status: 404 });
      }
      return NextResponse.json({
        ok: true,
        data: {
          ...product,
          features: JSON.parse(product.features || '[]'),
          useCases: JSON.parse(product.useCases || '[]'),
          requirements: JSON.parse(product.requirements || '[]'),
          badges: JSON.parse(product.badges || '[]'),
        },
      });
    }

    const products = await prisma.softwareProduct.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });

    const parsed = products.map((p) => ({
      ...p,
      features: JSON.parse(p.features || '[]'),
      useCases: JSON.parse(p.useCases || '[]'),
      requirements: JSON.parse(p.requirements || '[]'),
      badges: JSON.parse(p.badges || '[]'),
    }));

    return NextResponse.json({ ok: true, data: parsed });
  } catch (error) {
    console.error('[GET /api/store/software]', error);
    return NextResponse.json({ ok: false, error: 'Failed to fetch products' }, { status: 500 });
  }
}