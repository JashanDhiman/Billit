'use client';
import { useState } from 'react';
import Link from 'next/link';
import { TopBar } from '@/components/layout/TopBar';
import { InvoiceStatusBadge } from '@/components/ui/Badge';
import { Spinner } from '@/components/ui/Spinner';
import { useInvoices } from '@/hooks/useInvoices';
import { formatDistanceToNow } from 'date-fns';
import { InvoiceStatus } from '@prisma/client';
const TABS: [{ label: string; value: InvoiceStatus | 'ALL' }] = [
  { label: 'All', value: 'ALL' },
  { label: 'Unpaid', value: 'UNPAID' },
  { label: 'Partial', value: 'PARTIAL' },
  { label: 'Paid', value: 'PAID' },
] as unknown as [{ label: string; value: InvoiceStatus | 'ALL' }];
const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(n);
export default function InvoicesPage() {
  const [activeTab, setActiveTab] = useState<InvoiceStatus | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const { data, isLoading } = useInvoices({
    status: activeTab === 'ALL' ? undefined : activeTab,
    search: search || undefined,
  });
  const invoices = data?.data ?? [];
  return (
    <div>
      <TopBar
        title="Invoices"
        action={
          <Link
            href="/invoices/new"
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-xl"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            New Invoice
          </Link>
        }
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 space-y-4">
        <div className="relative">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="Search by customer name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
        </div>
        <div className="flex gap-1.5 bg-gray-100/80 p-1 rounded-xl w-fit">
          {(
            [
              { label: 'All', value: 'ALL' },
              { label: 'Unpaid', value: 'UNPAID' },
              { label: 'Partial', value: 'PARTIAL' },
              { label: 'Paid', value: 'PAID' },
            ] as { label: string; value: InvoiceStatus | 'ALL' }[]
          ).map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${activeTab === tab.value ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner className="h-6 w-6" />
          </div>
        ) : invoices.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-gray-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
            </div>
            <p className="text-gray-500 font-medium">
              {search ? 'No invoices match your search' : 'No invoices yet'}
            </p>
            {!search && (
              <Link
                href="/invoices/new"
                className="inline-flex items-center gap-1.5 mt-3 px-4 py-2 bg-brand-600 text-white text-sm font-medium rounded-xl hover:bg-brand-700"
              >
                Create your first invoice
              </Link>
            )}
          </div>
        ) : (
          <div className="space-y-2.5">
            {invoices.map((inv) => (
              <Link key={inv.id} href={`/invoices/${inv.id}`}>
                <div className="bg-white border border-gray-100 rounded-2xl p-4 hover:border-brand-200 hover:shadow-sm transition-all active:scale-[0.99]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-gray-900 text-sm">
                          {inv.customer.name}
                        </span>
                        <span className="text-xs text-gray-400 font-mono">
                          {inv.invoiceNumber}
                        </span>
                        <InvoiceStatusBadge status={inv.status} />
                      </div>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                        <span>
                          {inv.itemCount} item{inv.itemCount !== 1 ? 's' : ''}
                        </span>
                        <span>·</span>
                        <span>
                          {formatDistanceToNow(new Date(inv.createdAt), {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-semibold text-gray-900 text-sm">
                        {fmt(inv.totalAmount)}
                      </p>
                      {inv.dueAmount > 0 && (
                        <p className="text-xs text-red-500 mt-0.5">
                          {fmt(inv.dueAmount)} due
                        </p>
                      )}
                      <p className="text-xs text-green-600 mt-0.5">
                        +{fmt(inv.totalProfit)} profit
                      </p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
            {data && data.total > data.data.length && (
              <p className="text-center text-xs text-gray-400 py-2">
                Showing {data.data.length} of {data.total} invoices
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
