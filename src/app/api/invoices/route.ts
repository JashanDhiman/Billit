import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/session';
import { createInvoiceSchema } from '@/lib/validations';
import { generateInvoiceNumber } from '@/lib/invoice-number';
import {
  calculateInvoiceTotals,
  serializeInvoice,
} from '@/lib/invoice-helpers';
import { generateUPILink } from '@/lib/upi';
import { generateWhatsAppUrl } from '@/lib/whatsapp';
import { InvoiceStatus } from '@prisma/client';

export async function GET(req: NextRequest) {
  const user = await requireAuth(req);
  const { searchParams } = req.nextUrl;
  const status = searchParams.get('status') as InvoiceStatus | null;
  const search = searchParams.get('search') || '';
  const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
  const pageSize = Math.min(50, parseInt(searchParams.get('pageSize') || '20'));
  const skip = (page - 1) * pageSize;
  const where = {
    userId: user.id,
    deletedAt: null,
    ...(status && { status }),
    ...(search && {
      customer: { name: { contains: search, mode: 'insensitive' as const } },
    }),
  };
  const [total, invoices] = await Promise.all([
    prisma.invoice.count({ where }),
    prisma.invoice.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        invoiceNumber: true,
        status: true,
        totalAmount: true,
        paidAmount: true,
        dueAmount: true,
        totalProfit: true,
        createdAt: true,
        dueDate: true,
        customer: { select: { id: true, name: true, phone: true } },
        _count: { select: { items: true } },
      },
    }),
  ]);
  const data = invoices.map((inv) => ({
    ...serializeInvoice(inv as unknown as Record<string, unknown>),
    itemCount: inv._count.items,
    _count: undefined,
  }));
  return NextResponse.json({
    data,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  });
}

export async function POST(req: NextRequest) {
  const user = await requireAuth(req);
  const body = await req.json();
  const result = createInvoiceSchema.safeParse(body);
  if (!result.success)
    return NextResponse.json(
      { error: result.error.errors[0].message },
      { status: 400 }
    );
  const { customerId, items, gstPercent, notes, dueDate } = result.data;
  const customer = await prisma.customer.findFirst({
    where: { id: customerId, userId: user.id, deletedAt: null },
  });
  if (!customer)
    return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
  const {
    subtotal,
    gstAmount,
    totalAmount,
    totalCost,
    totalProfit,
    dueAmount,
    processedItems,
  } = calculateInvoiceTotals(items, gstPercent ?? 0);
  const invoiceNumber = await generateInvoiceNumber(user.id);
  const invoice = await prisma.$transaction(async (tx) => {
    const created = await tx.invoice.create({
      data: {
        userId: user.id,
        customerId,
        invoiceNumber,
        status: 'UNPAID',
        subtotal,
        gstPercent: gstPercent ?? 0,
        gstAmount,
        totalAmount,
        paidAmount: 0,
        dueAmount,
        totalCost,
        totalProfit,
        notes: notes || null,
        dueDate: dueDate ? new Date(dueDate) : null,
        items: {
          create: processedItems.map((i) => ({
            name: i.name,
            quantity: i.quantity,
            unit: i.unit || null,
            sellingPrice: i.sellingPrice,
            costPrice: i.costPrice,
            lineTotal: i.lineTotal,
            lineProfit: i.lineProfit,
          })),
        },
      },
      include: {
        items: true,
        payments: true,
        customer: { select: { id: true, name: true, phone: true } },
      },
    });
    await tx.customer.update({
      where: { id: customerId },
      data: { totalDue: { increment: totalAmount } },
    });
    return created;
  });
  const fullUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { upiId: true, businessName: true },
  });
  const upiLink = fullUser?.upiId
    ? generateUPILink({
        upiId: fullUser.upiId,
        payeeName: fullUser.businessName,
        amount: totalAmount.toNumber(),
        invoiceNumber: invoice.invoiceNumber,
      })
    : null;
  const whatsappUrl = customer.phone
    ? generateWhatsAppUrl({
        phone: customer.phone,
        businessName: fullUser?.businessName || '',
        invoiceNumber: invoice.invoiceNumber,
        totalAmount: totalAmount.toNumber(),
        dueAmount: dueAmount.toNumber(),
        appUrl: process.env.NEXT_PUBLIC_APP_URL!,
      })
    : null;
  return NextResponse.json(
    {
      data: {
        ...serializeInvoice(invoice as unknown as Record<string, unknown>),
        itemCount: invoice.items.length,
        upiLink,
        whatsappUrl,
      },
    },
    { status: 201 }
  );
}
