'use client';
import { useState } from 'react';
import Link from 'next/link';
import { TopBar } from '@/components/layout/TopBar';
import { Card } from '@/components/ui/Card';
import { InvoiceStatusBadge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { useInvoices } from '@/hooks/useInvoices';
import { useDashboard } from '@/hooks/useDashboard';
import { formatDistanceToNow, isPast, parseISO } from 'date-fns';
import { InvoiceStatus } from '@prisma/client';
import { clsx } from 'clsx';
const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
type FilterTab = 'ALL' | 'UNPAID' | 'PARTIAL';
export default function UdharPage() {
  const [tab, setTab] = useState<FilterTab>('ALL');
  const { data: unpaidData, isLoading } = useInvoices({
    status: 'UNPAID' as InvoiceStatus,
    pageSize: 50,
  });
  const { data: partialData } = useInvoices({
    status: 'PARTIAL' as InvoiceStatus,
    pageSize: 50,
  });
  const { data: dashData } = useDashboard();
  const allInvoices = [
    ...(unpaidData?.data ?? []),
    ...(partialData?.data ?? []),
  ].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  const invoices =
    tab === 'ALL'
      ? allInvoices
      : tab === 'UNPAID'
        ? (unpaidData?.data ?? [])
        : (partialData?.data ?? []);
  const totalPending = dashData?.data.pending.amount ?? 0;
  const pendingCount = dashData?.data.pending.invoiceCount ?? 0;
  const overdue = invoices.filter(
    (i) => i.dueDate && isPast(parseISO(i.dueDate))
  );
  const waUrl = (inv: {
    customer: { name: string; phone?: string | null };
    invoiceNumber: string;
    dueAmount: number;
  }) => {
    if (!inv.customer.phone) return '#';
    const p = inv.customer.phone.replace(/\D/g, '');
    const wc = p.startsWith('91') ? p : `91${p}`;
    const msg = `Hello ${inv.customer.name},\n\nThis is a gentle reminder that your payment of *₹${inv.dueAmount.toLocaleString('en-IN')}* for invoice *${inv.invoiceNumber}* is pending.\n\nPlease arrange payment at your earliest convenience.\n\nThank you 🙏`;
    return `https://wa.me/${wc}?text=${encodeURIComponent(msg)}`;
  };
  return (
    <div>
      <TopBar title="Udhar — Pending" />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-5 space-y-4">
        <div className="bg-amber-500 rounded-2xl p-5 text-white">
          <p className="text-sm font-medium text-amber-100 mb-1">
            Total Pending Amount
          </p>
          <p className="text-4xl font-bold tracking-tight">
            {fmt(totalPending)}
          </p>
          <p className="text-sm text-amber-100 mt-2">
            Across {pendingCount} unpaid invoice{pendingCount !== 1 ? 's' : ''}
          </p>
          {overdue.length > 0 && (
            <div className="mt-3 flex items-center gap-2 bg-white/20 rounded-xl px-3 py-2">
              <svg
                className="w-4 h-4 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
              <p className="text-sm font-medium">
                {overdue.length} invoice{overdue.length !== 1 ? 's' : ''}{' '}
                overdue
              </p>
            </div>
          )}
        </div>
        <div className="flex gap-1.5 bg-gray-100/80 p-1 rounded-xl w-fit">
          {(['ALL', 'UNPAID', 'PARTIAL'] as FilterTab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${tab === t ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {t === 'ALL'
                ? 'All Pending'
                : t === 'UNPAID'
                  ? 'Unpaid'
                  : 'Partial'}
            </button>
          ))}
        </div>
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner className="h-6 w-6" />
          </div>
        ) : invoices.length === 0 ? (
          <Card>
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-2xl bg-green-50 flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-green-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <p className="font-semibold text-gray-700">All clear!</p>
              <p className="text-sm text-gray-400 mt-1">
                No pending payments 🎉
              </p>
            </div>
          </Card>
        ) : (
          <div className="space-y-2.5">
            {invoices.map((inv) => {
              const od = inv.dueDate && isPast(parseISO(inv.dueDate));
              return (
                <Link key={inv.id} href={`/invoices/${inv.id}`}>
                  <div
                    className={clsx(
                      'bg-white rounded-2xl border p-4 hover:shadow-sm transition-all active:scale-[0.99]',
                      od ? 'border-red-200 bg-red-50/30' : 'border-gray-100'
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center flex-shrink-0 text-amber-600 font-bold text-base">
                          {inv.customer.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-gray-900 text-sm">
                              {inv.customer.name}
                            </span>
                            <InvoiceStatusBadge status={inv.status} />
                            {od && (
                              <span className="text-[10px] font-semibold text-red-600 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded-full">
                                OVERDUE
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {inv.invoiceNumber} · {inv.itemCount} item
                            {inv.itemCount !== 1 ? 's' : ''}
                          </p>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {formatDistanceToNow(new Date(inv.createdAt), {
                              addSuffix: true,
                            })}
                          </p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-base font-bold text-red-600">
                          {fmt(inv.dueAmount)}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          of {fmt(inv.totalAmount)}
                        </p>
                        {inv.paidAmount > 0 && (
                          <div className="mt-1.5">
                            <div className="w-20 h-1 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-green-400 rounded-full"
                                style={{
                                  width: `${Math.min((inv.paidAmount / inv.totalAmount) * 100, 100).toFixed(0)}%`,
                                }}
                              />
                            </div>
                            <p className="text-[10px] text-gray-400 mt-0.5">
                              {(
                                (inv.paidAmount / inv.totalAmount) *
                                100
                              ).toFixed(0)}
                              % paid
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                    {inv.customer.phone && (
                      <div className="mt-3 pt-3 border-t border-gray-50 flex items-center gap-2">
                        <a
                          href={waUrl(inv)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center gap-1.5 text-xs text-green-600 font-medium hover:text-green-700 bg-green-50 px-2.5 py-1.5 rounded-lg hover:bg-green-100 transition-colors"
                        >
                          <svg
                            className="w-3.5 h-3.5"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z" />
                            <path d="M12 0C5.373 0 0 5.373 0 12c0 2.126.556 4.116 1.516 5.853L.082 23.51a.5.5 0 00.609.608l5.742-1.462A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.908 0-3.694-.524-5.218-1.432l-.374-.222-3.88.988.982-3.79-.241-.387A9.96 9.96 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
                          </svg>
                          Send reminder
                        </a>
                        <span className="text-xs text-gray-300">·</span>
                        <span className="text-xs text-gray-400">
                          {inv.customer.phone}
                        </span>
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
