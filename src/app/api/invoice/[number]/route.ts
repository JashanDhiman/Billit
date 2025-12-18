import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { serializeInvoice } from '@/lib/invoice-helpers';
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ number: string }> }
) {
  const { number } = await params;
  const invoice = await prisma.invoice.findFirst({
    where: { invoiceNumber: number.toUpperCase(), deletedAt: null },
    include: {
      customer: { select: { name: true, phone: true, email: true } },
      items: {
        select: {
          id: true,
          name: true,
          quantity: true,
          unit: true,
          sellingPrice: true,
          lineTotal: true,
        },
      },
      payments: {
        select: { id: true, amount: true, method: true, paidAt: true },
        orderBy: { paidAt: 'asc' },
      },
      user: {
        select: {
          businessName: true,
          ownerName: true,
          phone: true,
          address: true,
          gstin: true,
          upiId: true,
        },
      },
    },
  });
  if (!invoice)
    return NextResponse.json({ error: 'Invoice not found' }, { status: 404 });
  return NextResponse.json({
    data: serializeInvoice(invoice as unknown as Record<string, unknown>),
  });
}
