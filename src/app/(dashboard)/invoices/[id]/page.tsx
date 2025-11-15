'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { TopBar } from '@/components/layout/TopBar';
import { Card } from '@/components/ui/Card';
import { Badge, InvoiceStatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Spinner } from '@/components/ui/Spinner';
import { UPIBlock } from '@/components/invoice/UPIBlock';
import { useInvoice, useRecordPayment } from '@/hooks/useInvoices';
import { format } from 'date-fns';
import { useSWRConfig } from 'swr';
const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(n);
const METHODS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'UPI', label: 'UPI' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { value: 'OTHER', label: 'Other' },
];
export default function InvoiceDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const router = useRouter();
  const { mutate } = useSWRConfig();
  const { data, isLoading } = useInvoice(id);
  const { trigger, isMutating } = useRecordPayment(id);
  const [payOpen, setPayOpen] = useState(false);
  const [delOpen, setDelOpen] = useState(false);
  const [payAmt, setPayAmt] = useState('');
  const [payMethod, setPayMethod] = useState('CASH');
  const [payNote, setPayNote] = useState('');
  const [payErr, setPayErr] = useState('');
  const [delLoading, setDelLoading] = useState(false);
  const inv = data?.data;
  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Spinner className="h-7 w-7" />
      </div>
    );
  if (!inv)
    return (
      <div className="text-center py-20 text-gray-400">Invoice not found</div>
    );
  const handlePayment = async () => {
    setPayErr('');
    const amt = parseFloat(payAmt);
    if (!amt || amt <= 0) {
      setPayErr('Enter a valid amount');
      return;
    }
    if (amt > inv.dueAmount + 0.01) {
      setPayErr(`Max due is ${fmt(inv.dueAmount)}`);
      return;
    }
    try {
      await trigger({
        amount: amt,
        method: payMethod as 'CASH' | 'UPI' | 'BANK_TRANSFER' | 'OTHER',
        note: payNote,
      });
      mutate(`/api/invoices/${id}`);
      mutate('/api/invoices');
      mutate('/api/dashboard');
      setPayOpen(false);
      setPayAmt('');
      setPayNote('');
    } catch (e) {
      setPayErr(e instanceof Error ? e.message : 'Payment failed');
    }
  };
  const handleDelete = async () => {
    setDelLoading(true);
    await fetch(`/api/invoices/${id}`, { method: 'DELETE' });
    mutate('/api/invoices');
    mutate('/api/dashboard');
    router.push('/invoices');
  };
  return (
    <div>
      <TopBar
        title={inv.invoiceNumber}
        action={
          <button
            onClick={() => setDelOpen(true)}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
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
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        }
      />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-5 space-y-4">
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h2 className="font-semibold text-gray-900">
                  {inv.customer.name}
                </h2>
                <InvoiceStatusBadge status={inv.status} />
              </div>
              {inv.customer.phone && (
                <p className="text-sm text-gray-400">{inv.customer.phone}</p>
              )}
              <p className="text-xs text-gray-400 mt-1">
                Created {format(new Date(inv.createdAt), 'dd MMM yyyy, h:mm a')}
              </p>
              {inv.dueDate && (
                <p className="text-xs text-amber-500 mt-0.5">
                  Due {format(new Date(inv.dueDate), 'dd MMM yyyy')}
                </p>
              )}
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-gray-900">
                {fmt(inv.totalAmount)}
              </p>
              {inv.dueAmount > 0 && (
                <p className="text-sm text-red-500 font-medium">
                  {fmt(inv.dueAmount)} due
                </p>
              )}
            </div>
          </div>
        </Card>
        <Card padding="none">
          <div className="px-4 sm:px-5 py-3.5 border-b border-gray-100">
            <h3 className="font-semibold text-gray-900 text-sm">Items</h3>
          </div>
          <div className="divide-y divide-gray-50">
            {inv.items.map((item) => (
              <div key={item.id} className="px-4 sm:px-5 py-3">
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {item.quantity} {item.unit || '×'} ₹{item.sellingPrice}
                    </p>
                  </div>
                  <div className="text-right ml-3">
                    <p className="text-sm font-semibold text-gray-900">
                      {fmt(item.lineTotal)}
                    </p>
                    <p className="text-xs text-green-600">
                      +{fmt(item.lineProfit)} profit
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="px-4 sm:px-5 py-3.5 bg-gray-50 rounded-b-2xl space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Subtotal</span>
              <span className="font-medium text-gray-700">
                {fmt(inv.subtotal)}
              </span>
            </div>
            {inv.gstPercent > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">GST ({inv.gstPercent}%)</span>
                <span className="font-medium text-gray-700">
                  {fmt(inv.gstAmount)}
                </span>
              </div>
            )}
            <div className="flex justify-between text-sm font-semibold">
              <span className="text-gray-900">Total</span>
              <span className="text-gray-900">{fmt(inv.totalAmount)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Profit</span>
              <span className="font-semibold text-green-600">
                {fmt(inv.totalProfit)}
              </span>
            </div>
          </div>
        </Card>
        {inv.payments.length > 0 && (
          <Card padding="none">
            <div className="px-4 sm:px-5 py-3.5 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900 text-sm">Payments</h3>
            </div>
            <div className="divide-y divide-gray-50">
              {inv.payments.map((p) => (
                <div
                  key={p.id}
                  className="px-4 sm:px-5 py-3 flex items-center justify-between"
                >
                  <div>
                    <Badge variant="gray">{p.method}</Badge>
                    {p.note && (
                      <p className="text-xs text-gray-400 mt-0.5">{p.note}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-0.5">
                      {format(new Date(p.paidAt), 'dd MMM yyyy, h:mm a')}
                    </p>
                  </div>
                  <p className="font-semibold text-green-600 text-sm">
                    {fmt(p.amount)}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        )}
        {inv.notes && (
          <Card>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              Notes
            </p>
            <p className="text-sm text-gray-600">{inv.notes}</p>
          </Card>
        )}
        <div className="space-y-3 pb-4">
          {inv.status !== 'PAID' && (
            <Button
              fullWidth
              size="lg"
              onClick={() => {
                setPayAmt(String(inv.dueAmount));
                setPayOpen(true);
              }}
            >
              Record Payment
            </Button>
          )}
          <div className="grid grid-cols-2 gap-3">
            {inv.whatsappUrl && (
              <a
                href={inv.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 py-2.5 bg-green-500 hover:bg-green-600 text-white text-sm font-medium rounded-xl transition-colors"
              >
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z" />
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 2.126.556 4.116 1.516 5.853L.082 23.51a.5.5 0 00.609.608l5.742-1.462A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.908 0-3.694-.524-5.218-1.432l-.374-.222-3.88.988.982-3.79-.241-.387A9.96 9.96 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
                </svg>
                WhatsApp
              </a>
            )}
            {inv.upiLink && inv.status !== 'PAID' && (
              <a
                href={inv.upiLink}
                className="flex items-center justify-center gap-2 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-xl transition-colors"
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
                    d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                  />
                </svg>
                Pay via UPI
              </a>
            )}
          </div>
          {inv.upiLink && inv.status !== 'PAID' && inv.user?.upiId && (
            <UPIBlock
              upiLink={inv.upiLink}
              amount={inv.dueAmount}
              invoiceNumber={inv.invoiceNumber}
              upiId={inv.user.upiId}
            />
          )}
        </div>
      </div>
      <Modal
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title="Record Payment"
      >
        <div className="space-y-4">
          {payErr && (
            <p className="text-sm text-red-500 bg-red-50 rounded-xl px-3 py-2">
              {payErr}
            </p>
          )}
          <Input
            label="Amount (₹)"
            type="number"
            min="0"
            step="0.01"
            value={payAmt}
            onChange={(e) => setPayAmt(e.target.value)}
            hint={`Max: ${fmt(inv.dueAmount)}`}
            prefix="₹"
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Payment Method
            </label>
            <div className="grid grid-cols-2 gap-2">
              {METHODS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setPayMethod(m.value)}
                  className={`py-2.5 px-3 rounded-xl text-sm font-medium border transition-all ${payMethod === m.value ? 'bg-brand-50 border-brand-300 text-brand-700' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
          <Input
            label="Note (optional)"
            placeholder="e.g. Paid via GPay"
            value={payNote}
            onChange={(e) => setPayNote(e.target.value)}
          />
          <Button
            fullWidth
            size="lg"
            loading={isMutating}
            onClick={handlePayment}
          >
            Confirm Payment
          </Button>
        </div>
      </Modal>
      <Modal
        open={delOpen}
        onClose={() => setDelOpen(false)}
        title="Delete Invoice"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            Are you sure you want to delete{' '}
            <span className="font-semibold">{inv.invoiceNumber}</span>? This
            cannot be undone.
          </p>
          <div className="flex gap-3">
            <Button
              variant="secondary"
              fullWidth
              onClick={() => setDelOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              fullWidth
              loading={delLoading}
              onClick={handleDelete}
            >
              Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
