import { prisma } from '@/lib/prisma';

export async function generateInvoiceNumber(userId: string): Promise<string> {
  // Generate user-specific invoice numbers to avoid conflicts
  const userPrefix = `USR${userId.slice(-4)}`; // Use last 4 chars of user ID
  const count = await prisma.invoice.count({ where: { userId } });
  return `${userPrefix}-${String(count + 1).padStart(4, '0')}`;
}
