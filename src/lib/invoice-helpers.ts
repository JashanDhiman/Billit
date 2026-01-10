import { Prisma } from '@prisma/client';
import { InvoiceItemInput } from '@/types/invoice';
export function calculateInvoiceTotals(
  items: InvoiceItemInput[],
  gstPercent: number
) {
  let subtotal = new Prisma.Decimal(0),
    totalCost = new Prisma.Decimal(0);
  const processedItems = items.map((item) => {
    const qty = new Prisma.Decimal(item.quantity),
      selling = new Prisma.Decimal(item.sellingPrice),
      cost = new Prisma.Decimal(item.costPrice);
    const lineTotal = qty.mul(selling),
      lineProfit = qty.mul(selling.sub(cost));
    subtotal = subtotal.add(lineTotal);
    totalCost = totalCost.add(qty.mul(cost));
    return { ...item, lineTotal, lineProfit };
  });
  const gstAmount = subtotal.mul(new Prisma.Decimal(gstPercent)).div(100);
  const totalAmount = subtotal.add(gstAmount),
    totalProfit = subtotal.sub(totalCost);
  return {
    subtotal,
    gstAmount,
    totalAmount,
    totalCost,
    totalProfit,
    dueAmount: totalAmount,
    processedItems,
  };
}
export function serializeInvoice<T extends Record<string, unknown>>(obj: T): T {
  const r = { ...obj };
  for (const k of Object.keys(r)) {
    const v = r[k];
    if (v !== null && typeof v === 'object' && 'toNumber' in (v as object))
      (r as Record<string, unknown>)[k] = (v as Prisma.Decimal).toNumber();
    else if (v instanceof Date)
      (r as Record<string, unknown>)[k] = v.toISOString();
    else if (Array.isArray(v))
      (r as Record<string, unknown>)[k] = v.map((i) =>
        typeof i === 'object' && i !== null
          ? serializeInvoice(i as Record<string, unknown>)
          : i
      );
  }
  return r;
}
