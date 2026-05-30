import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/admin/store/software
export async function GET() {
  try {
    const products = await prisma.softwareProduct.findMany({
      orderBy: { sortOrder: 'asc' },
    });
    return NextResponse.json({ ok: true, data: products });
  } catch (error) {
    console.error('[GET /api/admin/store/software]', error);
    return NextResponse.json({ ok: false, error: 'Failed to fetch products' }, { status: 500 });
  }
}

// POST /api/admin/store/software
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, slug, description, price, priceUnit, features, useCases, requirements, badges, icon, isActive, sortOrder } = body;

    if (!name || !slug || !price) {
      return NextResponse.json({ ok: false, error: 'name, slug, and price are required' }, { status: 400 });
    }

    const product = await prisma.softwareProduct.create({
      data: {
        name,
        slug,
        description: description || '',
        price: parseFloat(price),
        priceUnit: priceUnit || 'onetime',
        features: JSON.stringify(features || []),
        useCases: JSON.stringify(useCases || []),
        requirements: JSON.stringify(requirements || []),
        badges: JSON.stringify(badges || []),
        icon: icon || '📱',
        isActive: isActive !== false,
        sortOrder: sortOrder || 0,
      },
    });

    return NextResponse.json({ ok: true, data: product });
  } catch (error: any) {
    console.error('[POST /api/admin/store/software]', error);
    if (error.code === 'P2002') {
      return NextResponse.json({ ok: false, error: 'A product with this slug already exists' }, { status: 409 });
    }
    return NextResponse.json({ ok: false, error: 'Failed to create product' }, { status: 500 });
  }
}

// PATCH /api/admin/store/software
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, ...data } = body;

    if (!id) {
      return NextResponse.json({ ok: false, error: 'id is required' }, { status: 400 });
    }

    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.slug !== undefined) updateData.slug = data.slug;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.price !== undefined) updateData.price = parseFloat(data.price);
    if (data.priceUnit !== undefined) updateData.priceUnit = data.priceUnit;
    if (data.features !== undefined) updateData.features = JSON.stringify(data.features);
    if (data.useCases !== undefined) updateData.useCases = JSON.stringify(data.useCases);
    if (data.requirements !== undefined) updateData.requirements = JSON.stringify(data.requirements);
    if (data.badges !== undefined) updateData.badges = JSON.stringify(data.badges);
    if (data.icon !== undefined) updateData.icon = data.icon;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.sortOrder !== undefined) updateData.sortOrder = data.sortOrder;

    const product = await prisma.softwareProduct.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ ok: true, data: product });
  } catch (error) {
    console.error('[PATCH /api/admin/store/software]', error);
    return NextResponse.json({ ok: false, error: 'Failed to update product' }, { status: 500 });
  }
}

// DELETE /api/admin/store/software?id=xxx
export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ ok: false, error: 'id is required' }, { status: 400 });
    }

    await prisma.softwareProduct.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[DELETE /api/admin/store/software]', error);
    return NextResponse.json({ ok: false, error: 'Failed to delete product' }, { status: 500 });
  }
}