import Link from 'next/link';
import { RecentInvoice } from '@/types/dashboard';
import { InvoiceStatusBadge } from '@/components/ui/Badge';
import { formatDistanceToNow } from 'date-fns';
const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
export function RecentTransactions({
  invoices,
}: {
  invoices: RecentInvoice[];
}) {
  if (!invoices.length)
    return (
      <div className="text-center py-8">
        <p className="text-sm text-gray-400">No transactions yet</p>
      </div>
    );
  return (
    <div className="divide-y divide-gray-50">
      {invoices.map((inv) => (
        <Link key={inv.id} href={`/invoices/${inv.id}`}>
          <div className="flex items-center justify-between py-3 px-2 hover:bg-gray-50 rounded-xl -mx-2 transition-colors">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0 text-brand-600 font-semibold text-sm">
                {inv.customer.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {inv.customer.name}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-xs text-gray-400 font-mono">
                    {inv.invoiceNumber}
                  </span>
                  <span className="text-gray-200">·</span>
                  <span className="text-xs text-gray-400">
                    {formatDistanceToNow(new Date(inv.createdAt), {
                      addSuffix: true,
                    })}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 ml-2 flex-shrink-0">
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">
                  {fmt(inv.totalAmount)}
                </p>
                {inv.dueAmount > 0 && (
                  <p className="text-xs text-red-500">
                    {fmt(inv.dueAmount)} due
                  </p>
                )}
              </div>
              <InvoiceStatusBadge status={inv.status} />
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
