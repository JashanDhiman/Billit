import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/session';
export async function GET(req: NextRequest) {
  const user = await requireAuth(req);
  const now = new Date();
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    0,
    0,
    0
  );
  const todayEnd = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    23,
    59,
    59
  );
  const [todayInv, pendingRes, recentInv, totalCustomers] = await Promise.all([
    prisma.invoice.aggregate({
      where: {
        userId: user.id,
        deletedAt: null,
        status: 'PAID',
        createdAt: { gte: todayStart, lte: todayEnd },
      },
      _sum: { totalAmount: true, totalProfit: true },
      _count: { id: true },
    }),
    prisma.invoice.aggregate({
      where: {
        userId: user.id,
        deletedAt: null,
        status: { in: ['UNPAID', 'PARTIAL'] },
      },
      _sum: { dueAmount: true },
      _count: { id: true },
    }),
    prisma.invoice.findMany({
      where: { userId: user.id, deletedAt: null },
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        invoiceNumber: true,
        status: true,
        totalAmount: true,
        dueAmount: true,
        createdAt: true,
        customer: { select: { name: true } },
      },
    }),
    prisma.customer.count({ where: { userId: user.id, deletedAt: null } }),
  ]);
  return NextResponse.json({
    data: {
      today: {
        revenue: todayInv._sum.totalAmount?.toNumber() ?? 0,
        profit: todayInv._sum.totalProfit?.toNumber() ?? 0,
        invoiceCount: todayInv._count.id,
      },
      pending: {
        amount: pendingRes._sum.dueAmount?.toNumber() ?? 0,
        invoiceCount: pendingRes._count.id,
      },
      totalCustomers,
      recentInvoices: recentInv.map((i) => ({
        ...i,
        totalAmount: i.totalAmount.toNumber(),
        dueAmount: i.dueAmount.toNumber(),
        createdAt: i.createdAt.toISOString(),
      })),
    },
  });
}
