import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/session';
import { serializeInvoice } from '@/lib/invoice-helpers';
import { generateUPILink } from '@/lib/upi';
import { generateWhatsAppUrl } from '@/lib/whatsapp';
type Params = { params: Promise<{ id: string }> };
export async function GET(req: NextRequest, { params }: Params) {
  const user = await requireAuth(req);
  const { id } = await params;
  const invoice = await prisma.invoice.findFirst({
    where: { id, userId: user.id, deletedAt: null },
    include: {
      items: true,
      payments: { orderBy: { paidAt: 'asc' } },
      customer: { select: { id: true, name: true, phone: true } },
      user: { select: { id: true, upiId: true, businessName: true } },
    },
  });
  if (!invoice)
    return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
  const upiLink = invoice.user.upiId
    ? generateUPILink({
        upiId: invoice.user.upiId,
        payeeName: invoice.user.businessName,
        amount: invoice.dueAmount.toNumber(),
        invoiceNumber: invoice.invoiceNumber,
      })
    : null;
  const whatsappUrl = invoice.customer.phone
    ? generateWhatsAppUrl({
        phone: invoice.customer.phone,
        businessName: invoice.user.businessName,
        invoiceNumber: invoice.invoiceNumber,
        totalAmount: invoice.totalAmount.toNumber(),
        dueAmount: invoice.dueAmount.toNumber(),
        appUrl: process.env.NEXT_PUBLIC_APP_URL!,
      })
    : null;
  return NextResponse.json({
    data: {
      ...serializeInvoice(invoice as unknown as Record<string, unknown>),
      itemCount: invoice.items.length,
      upiLink,
      whatsappUrl,
      user: {
        id: invoice.user.id,
        businessName: invoice.user.businessName,
        ownerName: user.ownerName,
        upiId: invoice.user.upiId,
      },
    },
  });
}
export async function PATCH(req: NextRequest, { params }: Params) {
  const user = await requireAuth(req);
  const { id } = await params;
  const body = await req.json();
  const invoice = await prisma.invoice.findFirst({
    where: { id, userId: user.id, deletedAt: null },
  });
  if (!invoice)
    return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
  const allowed: Record<string, unknown> = {};
  if (body.notes !== undefined) allowed.notes = body.notes;
  if (body.dueDate !== undefined)
    allowed.dueDate = body.dueDate ? new Date(body.dueDate) : null;
  const updated = await prisma.invoice.update({ where: { id }, data: allowed });
  return NextResponse.json({
    data: serializeInvoice(updated as unknown as Record<string, unknown>),
  });
}
export async function DELETE(req: NextRequest, { params }: Params) {
  const user = await requireAuth(req);
  const { id } = await params;
  const invoice = await prisma.invoice.findFirst({
    where: { id, userId: user.id, deletedAt: null },
  });
  if (!invoice)
    return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
  await prisma.$transaction(async (tx) => {
    await tx.invoice.update({ where: { id }, data: { deletedAt: new Date() } });
    if (invoice.dueAmount.toNumber() > 0)
      await tx.customer.update({
        where: { id: invoice.customerId },
        data: { totalDue: { decrement: invoice.dueAmount } },
      });
  });
  return NextResponse.json({ data: { success: true } });
}
