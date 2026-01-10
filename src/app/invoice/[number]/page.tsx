import { notFound } from 'next/navigation';
import { format } from 'date-fns';
import { InvoiceStatusBadge } from '@/components/ui/Badge';
import { UPIBlock } from '@/components/invoice/UPIBlock';
import { generateUPILink } from '@/lib/upi';
import type { Metadata } from 'next';
interface Item {
  id: string;
  name: string;
  quantity: number;
  unit: string | null;
  sellingPrice: number;
  lineTotal: number;
}
interface Payment {
  id: string;
  amount: number;
  method: string;
  paidAt: string;
}
interface PublicInvoice {
  id: string;
  invoiceNumber: string;
  status: string;
  subtotal: number;
  gstPercent: number;
  gstAmount: number;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  notes: string | null;
  dueDate: string | null;
  createdAt: string;
  customer: { name: string; phone: string | null; email: string | null };
  items: Item[];
  payments: Payment[];
  user: {
    businessName: string;
    ownerName: string;
    phone: string | null;
    address: string | null;
    gstin: string | null;
    upiId: string | null;
  };
}
async function getInvoice(number: string): Promise<PublicInvoice | null> {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL}/api/invoice/${number}`,
      { next: { revalidate: 60 } }
    );
    if (!res.ok) return null;
    const { data } = await res.json();
    return data;
  } catch {
    return null;
  }
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ number: string }>;
}): Promise<Metadata> {
  const { number } = await params;
  const inv = await getInvoice(number);
  if (!inv) return { title: 'Invoice not found' };
  return {
    title: `${inv.invoiceNumber} — ${inv.user.businessName}`,
    description: `Invoice for ₹${inv.totalAmount.toLocaleString('en-IN')} from ${inv.user.businessName}`,
  };
}
export default async function PublicInvoicePage({
  params,
}: {
  params: Promise<{ number: string }>;
}) {
  const { number } = await params;
  const inv = await getInvoice(number);
  if (!inv) notFound();
  const fmt = (n: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(n);
  const upiLink = inv.user.upiId
    ? generateUPILink({
        upiId: inv.user.upiId,
        payeeName: inv.user.businessName,
        amount: inv.dueAmount,
        invoiceNumber: inv.invoiceNumber,
      })
    : null;
  return (
    <div className="min-h-screen bg-gray-50 py-6 px-4">
      <div className="max-w-xl mx-auto space-y-4">
        <div className="bg-brand-600 rounded-2xl p-5 text-white">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-1">
                <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center font-bold text-sm">
                  {inv.user.businessName.charAt(0)}
                </div>
                <h1 className="font-bold text-lg leading-tight">
                  {inv.user.businessName}
                </h1>
              </div>
              {inv.user.address && (
                <p className="text-blue-100 text-xs mt-1">{inv.user.address}</p>
              )}
              {inv.user.phone && (
                <p className="text-blue-100 text-xs mt-0.5">{inv.user.phone}</p>
              )}
              {inv.user.gstin && (
                <p className="text-blue-200 text-xs mt-0.5 font-mono">
                  GSTIN: {inv.user.gstin}
                </p>
              )}
            </div>
            <InvoiceStatusBadge status={inv.status} />
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 p-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-xs text-gray-400 mb-0.5">Invoice to</p>
              <p className="font-bold text-gray-900 text-base">
                {inv.customer.name}
              </p>
              {inv.customer.phone && (
                <p className="text-sm text-gray-400">{inv.customer.phone}</p>
              )}
              {inv.customer.email && (
                <p className="text-sm text-gray-400">{inv.customer.email}</p>
              )}
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400 font-mono mb-0.5">
                {inv.invoiceNumber}
              </p>
              <p className="text-xs text-gray-400">
                {format(new Date(inv.createdAt), 'dd MMM yyyy')}
              </p>
              {inv.dueDate && (
                <p className="text-xs text-amber-500 font-medium mt-0.5">
                  Due: {format(new Date(inv.dueDate), 'dd MMM yyyy')}
                </p>
              )}
            </div>
          </div>
          <div
            className={`rounded-xl px-4 py-3 text-center ${inv.status === 'PAID' ? 'bg-green-50 border border-green-100' : 'bg-red-50 border border-red-100'}`}
          >
            <p
              className={`text-xs font-medium mb-1 ${inv.status === 'PAID' ? 'text-green-600' : 'text-red-500'}`}
            >
              {inv.status === 'PAID' ? 'Fully Paid ✓' : 'Amount Due'}
            </p>
            <p
              className={`text-3xl font-black ${inv.status === 'PAID' ? 'text-green-700' : 'text-red-600'}`}
            >
              {fmt(inv.status === 'PAID' ? inv.totalAmount : inv.dueAmount)}
            </p>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-900 text-sm">Items</h2>
          </div>
          <div className="divide-y divide-gray-50">
            {inv.items.map((item) => (
              <div
                key={item.id}
                className="px-5 py-3 flex items-center justify-between"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-gray-900">
                    {item.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    {item.quantity} {item.unit || '×'} {fmt(item.sellingPrice)}
                  </p>
                </div>
                <p className="text-sm font-semibold text-gray-900 ml-3 flex-shrink-0">
                  {fmt(item.lineTotal)}
                </p>
              </div>
            ))}
          </div>
          <div className="px-5 py-4 bg-gray-50 space-y-2 border-t border-gray-100">
            <div className="flex justify-between text-sm text-gray-500">
              <span>Subtotal</span>
              <span>{fmt(inv.subtotal)}</span>
            </div>
            {inv.gstPercent > 0 && (
              <div className="flex justify-between text-sm text-gray-500">
                <span>GST ({inv.gstPercent}%)</span>
                <span>{fmt(inv.gstAmount)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-gray-900 pt-1 border-t border-gray-200">
              <span>Total</span>
              <span>{fmt(inv.totalAmount)}</span>
            </div>
            {inv.paidAmount > 0 && inv.status !== 'PAID' && (
              <div className="flex justify-between text-sm text-green-600">
                <span>Paid</span>
                <span>− {fmt(inv.paidAmount)}</span>
              </div>
            )}
            {inv.dueAmount > 0 && (
              <div className="flex justify-between font-bold text-red-600">
                <span>Balance Due</span>
                <span>{fmt(inv.dueAmount)}</span>
              </div>
            )}
          </div>
        </div>
        {inv.payments.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900 text-sm">
                Payment History
              </h2>
            </div>
            <div className="divide-y divide-gray-50">
              {inv.payments.map((p) => (
                <div
                  key={p.id}
                  className="px-5 py-3 flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm text-gray-600 font-medium">
                      {p.method}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {format(new Date(p.paidAt), 'dd MMM yyyy, h:mm a')}
                    </p>
                  </div>
                  <p className="text-sm font-bold text-green-600">
                    {fmt(p.amount)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
        {inv.notes && (
          <div className="bg-white rounded-2xl border border-gray-100 p-5">
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wider mb-2">
              Note
            </p>
            <p className="text-sm text-gray-600">{inv.notes}</p>
          </div>
        )}
        {inv.status !== 'PAID' && upiLink && inv.user.upiId && (
          <UPIBlock
            upiLink={upiLink}
            amount={inv.dueAmount}
            invoiceNumber={inv.invoiceNumber}
            upiId={inv.user.upiId}
          />
        )}
        <div className="text-center py-4">
          <p className="text-xs text-gray-400">
            Powered by{' '}
            <span className="font-semibold text-brand-600">Billit</span> · Smart
            billing for Indian businesses
          </p>
        </div>
      </div>
    </div>
  );
}
