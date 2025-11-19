import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/session';
import { recordPaymentSchema } from '@/lib/validations';
import { serializeInvoice } from '@/lib/invoice-helpers';
import { InvoiceStatus, Prisma } from '@prisma/client';
type Params = { params: Promise<{ id: string }> };
export async function POST(req: NextRequest, { params }: Params) {
  const user = await requireAuth(req);
  const { id } = await params;
  const body = await req.json();
  const result = recordPaymentSchema.safeParse(body);
  if (!result.success)
    return NextResponse.json(
      { error: result.error.errors[0].message },
      { status: 400 }
    );
  const { amount, method, note, upiRef } = result.data;
  const invoice = await prisma.invoice.findFirst({
    where: { id, userId: user.id, deletedAt: null },
  });
  if (!invoice)
    return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
  if (invoice.status === 'PAID')
    return NextResponse.json(
      { error: 'Invoice is already fully paid' },
      { status: 400 }
    );
  const due = invoice.dueAmount.toNumber();
  if (amount > due + 0.01)
    return NextResponse.json(
      { error: `Payment ₹${amount} exceeds due ₹${due.toFixed(2)}` },
      { status: 400 }
    );
  const payAmt = new Prisma.Decimal(amount);
  const newPaid = invoice.paidAmount.add(payAmt);
  const newDue = invoice.totalAmount.sub(newPaid);
  const newStatus: InvoiceStatus = newDue.lessThanOrEqualTo(0.01)
    ? 'PAID'
    : newPaid.greaterThan(0)
      ? 'PARTIAL'
      : 'UNPAID';
  const updated = await prisma.$transaction(async (tx) => {
    await tx.payment.create({
      data: {
        invoiceId: id,
        amount: payAmt,
        method,
        note: note || null,
        upiRef: upiRef || null,
      },
    });
    const u = await tx.invoice.update({
      where: { id },
      data: {
        paidAmount: newPaid,
        dueAmount: newDue.lessThanOrEqualTo(0) ? 0 : newDue,
        status: newStatus,
      },
      include: {
        items: true,
        payments: { orderBy: { paidAt: 'asc' } },
        customer: { select: { id: true, name: true, phone: true } },
      },
    });
    await tx.customer.update({
      where: { id: invoice.customerId },
      data: { totalDue: { decrement: payAmt } },
    });
    return u;
  });
  return NextResponse.json({
    data: serializeInvoice(updated as unknown as Record<string, unknown>),
    message:
      newStatus === 'PAID'
        ? 'Invoice fully paid!'
        : `Payment recorded. ₹${newDue.toFixed(2)} still due.`,
  });
}
