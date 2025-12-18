import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/session';
import { createCustomerSchema } from '@/lib/validations';
import { serializeInvoice } from '@/lib/invoice-helpers';
export async function GET(req: NextRequest) {
  const user = await requireAuth(req);
  const search = req.nextUrl.searchParams.get('search') || '';
  const customers = await prisma.customer.findMany({
    where: {
      userId: user.id,
      deletedAt: null,
      ...(search && {
        name: { contains: search, mode: 'insensitive' as const },
      }),
    },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      phone: true,
      email: true,
      totalDue: true,
      _count: { select: { invoices: true } },
    },
  });
  return NextResponse.json({
    data: customers.map((c) => ({
      ...serializeInvoice(c as unknown as Record<string, unknown>),
      invoiceCount: c._count.invoices,
      _count: undefined,
    })),
  });
}
export async function POST(req: NextRequest) {
  const user = await requireAuth(req);
  const body = await req.json();
  const result = createCustomerSchema.safeParse(body);
  if (!result.success)
    return NextResponse.json(
      { error: result.error.errors[0].message },
      { status: 400 }
    );
  if (result.data.phone) {
    const existing = await prisma.customer.findFirst({
      where: { userId: user.id, phone: result.data.phone, deletedAt: null },
    });
    if (existing)
      return NextResponse.json(
        { error: `Customer with this number exists: ${existing.name}` },
        { status: 409 }
      );
  }
  const customer = await prisma.customer.create({
    data: {
      userId: user.id,
      name: result.data.name,
      phone: result.data.phone || null,
      email: result.data.email || null,
      address: result.data.address || null,
    },
  });
  return NextResponse.json({ data: customer }, { status: 201 });
}
