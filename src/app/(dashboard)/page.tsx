'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDashboard } from '@/hooks/useDashboard';
import { useAuth } from '@/hooks/useAuth';
import { TopBar } from '@/components/layout/TopBar';
import { StatCard } from '@/components/dashboard/StatCard';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { format } from 'date-fns';

function fmt(n: number, compact = false) {
  if (compact && n >= 100000) return '₹' + (n / 100000).toFixed(1) + 'L';
  if (compact && n >= 1000) return '₹' + (n / 1000).toFixed(1) + 'K';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
}
function getGreeting() {
  const h = new Date().getHours();
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, isLoading } = useDashboard();
  const router = useRouter();
  const stats = data?.data;
  const today = format(new Date(), 'EEEE, dd MMM yyyy');
  return (
    <div>
      <TopBar
        title="Dashboard"
        action={
          <Link
            href="/invoices/new"
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-xl transition-colors"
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
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 space-y-5">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Good {getGreeting()}, {user?.ownerName?.split(' ')[0]} 👋
          </h2>
          <p className="text-sm text-gray-400 mt-0.5">{today}</p>
        </div>
        {isLoading ? (
          <div className="flex justify-center py-16">
            <Spinner className="h-6 w-6" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard
                label="Today's Revenue"
                value={fmt(stats?.today.revenue ?? 0, true)}
                sub={`${stats?.today.invoiceCount ?? 0} invoice${(stats?.today.invoiceCount ?? 0) !== 1 ? 's' : ''} paid`}
                icon={
                  <svg
                    className="w-5 h-5 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.75}
                      d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                }
                iconBg="bg-blue-50"
              />
              <StatCard
                label="Today's Profit"
                value={fmt(stats?.today.profit ?? 0, true)}
                sub={
                  stats?.today.revenue
                    ? `${((stats.today.profit / stats.today.revenue) * 100).toFixed(1)}% margin`
                    : 'No sales yet'
                }
                icon={
                  <svg
                    className="w-5 h-5 text-green-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.75}
                      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    />
                  </svg>
                }
                iconBg="bg-green-50"
                trend={stats?.today.profit ? 'up' : 'neutral'}
                trendLabel={stats?.today.profit ? 'Profit today' : undefined}
              />
              <StatCard
                label="Pending"
                value={fmt(stats?.pending.amount ?? 0, true)}
                sub={`${stats?.pending.invoiceCount ?? 0} unpaid invoice${(stats?.pending.invoiceCount ?? 0) !== 1 ? 's' : ''}`}
                icon={
                  <svg
                    className="w-5 h-5 text-amber-500"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.75}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                }
                iconBg="bg-amber-50"
                trend={(stats?.pending.amount ?? 0) > 0 ? 'down' : 'neutral'}
                trendLabel={
                  (stats?.pending.amount ?? 0) > 0
                    ? 'Needs collection'
                    : undefined
                }
                onClick={() => router.push('/udhar')}
              />
              <StatCard
                label="Customers"
                value={String(stats?.totalCustomers ?? 0)}
                sub="Total active"
                icon={
                  <svg
                    className="w-5 h-5 text-purple-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.75}
                      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                    />
                  </svg>
                }
                iconBg="bg-purple-50"
                onClick={() => router.push('/customers')}
              />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:hidden">
              <Link
                href="/invoices/new"
                className="flex items-center justify-center gap-2 py-3 bg-brand-600 text-white text-sm font-medium rounded-xl"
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
              <Link
                href="/udhar"
                className="flex items-center justify-center gap-2 py-3 bg-amber-50 text-amber-700 text-sm font-medium rounded-xl border border-amber-100"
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
                    strokeWidth={1.75}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Collect Udhar
              </Link>
            </div>
            {(stats?.pending.amount ?? 0) > 0 && (
              <Link href="/udhar">
                <div className="flex items-center justify-between bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3.5 hover:bg-amber-100 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                      <svg
                        className="w-4 h-4 text-amber-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.75}
                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-amber-900">
                        {fmt(stats?.pending.amount ?? 0)} pending collection
                      </p>
                      <p className="text-xs text-amber-600 mt-0.5">
                        {stats?.pending.invoiceCount} unpaid invoice
                        {(stats?.pending.invoiceCount ?? 0) !== 1 ? 's' : ''} ·
                        Tap to view
                      </p>
                    </div>
                  </div>
                  <svg
                    className="w-4 h-4 text-amber-400 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </Link>
            )}
            <Card padding="none">
              <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900 text-sm">
                  Recent Transactions
                </h3>
                <Link
                  href="/invoices"
                  className="text-xs text-brand-600 font-medium hover:underline"
                >
                  View all
                </Link>
              </div>
              <div className="px-4 sm:px-5 py-2">
                <RecentTransactions invoices={stats?.recentInvoices ?? []} />
              </div>
            </Card>
            <div className="grid grid-cols-3 gap-3">
              {[
                {
                  label: 'Revenue this month',
                  sub: 'All paid invoices',
                  icon: '📈',
                  href: '/invoices?status=PAID',
                },
                {
                  label: 'Create invoice',
                  sub: 'Bill a customer',
                  icon: '🧾',
                  href: '/invoices/new',
                  hi: true,
                },
                {
                  label: 'View udhar',
                  sub: 'Who owes you',
                  icon: '💰',
                  href: '/udhar',
                },
              ].map((t) => (
                <Link key={t.href} href={t.href}>
                  <div
                    className={`rounded-2xl p-3.5 h-full transition-all active:scale-[0.98] ${t.hi ? 'bg-brand-600 text-white' : 'bg-white border border-gray-100 hover:border-brand-200'}`}
                  >
                    <div className="text-xl mb-2">{t.icon}</div>
                    <p
                      className={`text-xs font-semibold leading-tight ${t.hi ? 'text-white' : 'text-gray-900'}`}
                    >
                      {t.label}
                    </p>
                    <p
                      className={`text-xs mt-0.5 ${t.hi ? 'text-blue-200' : 'text-gray-400'}`}
                    >
                      {t.sub}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
