import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/session';
import { createProductSchema } from '@/lib/validations';
import { serializeInvoice } from '@/lib/invoice-helpers';
export async function GET(req: NextRequest) {
  const user = await requireAuth(req);
  const search = req.nextUrl.searchParams.get('search') || '';
  const products = await prisma.product.findMany({
    where: {
      userId: user.id,
      deletedAt: null,
      ...(search && {
        name: { contains: search, mode: 'insensitive' as const },
      }),
    },
    orderBy: { name: 'asc' },
  });
  return NextResponse.json({
    data: products.map((p) =>
      serializeInvoice(p as unknown as Record<string, unknown>)
    ),
  });
}
export async function POST(req: NextRequest) {
  const user = await requireAuth(req);
  const body = await req.json();
  const result = createProductSchema.safeParse(body);
  if (!result.success)
    return NextResponse.json(
      { error: result.error.errors[0].message },
      { status: 400 }
    );
  const product = await prisma.product.create({
    data: { userId: user.id, ...result.data },
  });
  return NextResponse.json(
    { data: serializeInvoice(product as unknown as Record<string, unknown>) },
    { status: 201 }
  );
}
