'use client';
import { useState, useCallback, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { v4 as uuidv4 } from 'uuid';
import { TopBar } from '@/components/layout/TopBar';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ItemRow, LineItem } from '@/components/invoice/ItemRow';
import { CustomerSelector } from '@/components/invoice/CustomerSelector';
import { useCreateInvoice } from '@/hooks/useInvoices';
interface Customer {
  id: string;
  name: string;
  phone: string | null;
}
const emptyItem = (): LineItem => ({
  id: uuidv4(),
  name: '',
  quantity: '1',
  unit: '',
  sellingPrice: '',
  costPrice: '',
});
const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(n);
export default function NewInvoicePage() {
  const router = useRouter();
  const sp = useSearchParams();
  const { trigger, isMutating } = useCreateInvoice();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [items, setItems] = useState<LineItem[]>([emptyItem()]);
  const [gstPercent, setGstPercent] = useState('0');
  const [notes, setNotes] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [custError, setCustError] = useState('');
  useEffect(() => {
    const cid = sp.get('customerId');
    if (!cid) return;
    fetch('/api/customers')
      .then((r) => r.json())
      .then(({ data }) => {
        const f = data?.find((c: { id: string }) => c.id === cid);
        if (f) setCustomer(f);
      });
  }, [sp]);
  const handleItemChange = useCallback(
    (id: string, field: keyof LineItem, value: string) => {
      setItems((p) =>
        p.map((i) => (i.id === id ? { ...i, [field]: value } : i))
      );
    },
    []
  );
  const addItem = () => setItems((p) => [...p, emptyItem()]);
  const removeItem = (id: string) =>
    setItems((p) => p.filter((i) => i.id !== id));
  const totals = (() => {
    let sub = 0,
      cost = 0;
    for (const i of items) {
      const q = parseFloat(i.quantity) || 0,
        s = parseFloat(i.sellingPrice) || 0,
        c = parseFloat(i.costPrice) || 0;
      sub += q * s;
      cost += q * c;
    }
    const gst = (sub * (parseFloat(gstPercent) || 0)) / 100;
    return {
      subtotal: sub,
      gst,
      total: sub + gst,
      profit: sub - cost,
      margin: sub > 0 ? ((sub - cost) / sub) * 100 : 0,
    };
  })();
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCustError('');
    if (!customer) {
      setCustError('Please select a customer');
      return;
    }
    const valid = items.filter(
      (i) => i.name.trim() && parseFloat(i.quantity) > 0
    );
    if (!valid.length) {
      setError('Add at least one item with a name and quantity');
      return;
    }
    try {
      const result = await trigger({
        customerId: customer.id,
        gstPercent: parseFloat(gstPercent) || 0,
        notes: notes || undefined,
        dueDate: dueDate || undefined,
        items: valid.map((i) => ({
          name: i.name.trim(),
          quantity: parseFloat(i.quantity),
          unit: i.unit || undefined,
          sellingPrice: parseFloat(i.sellingPrice) || 0,
          costPrice: parseFloat(i.costPrice) || 0,
        })),
      });
      router.push(`/invoices/${result.data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create invoice');
    }
  };
  return (
    <div>
      <TopBar title="New Invoice" />
      <form onSubmit={handleSubmit}>
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-5 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-100 rounded-xl px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}
          <Card>
            <h2 className="text-sm font-semibold text-gray-700 mb-3">
              Customer
            </h2>
            <CustomerSelector
              value={customer}
              onChange={(c) => {
                setCustomer(c);
                setCustError('');
              }}
              error={custError}
            />
          </Card>
          <Card>
            <h2 className="text-sm font-semibold text-gray-700 mb-3">
              Items{' '}
              <span className="ml-2 text-xs text-gray-400 font-normal">
                Enter cost price to track profit
              </span>
            </h2>
            <div className="space-y-3">
              {items.map((item, i) => (
                <ItemRow
                  key={item.id}
                  item={item}
                  index={i}
                  onChange={handleItemChange}
                  onRemove={removeItem}
                  canRemove={items.length > 1}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={addItem}
              className="mt-3 flex items-center justify-center gap-2 w-full py-2.5 border-2 border-dashed border-gray-200 rounded-xl text-sm text-gray-400 hover:border-brand-300 hover:text-brand-600 transition-colors"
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
              Add another item
            </button>
          </Card>
          <Card>
            <h2 className="text-sm font-semibold text-gray-700 mb-3">
              Additional Details
            </h2>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="GST %"
                  type="number"
                  placeholder="0"
                  min="0"
                  max="100"
                  step="0.1"
                  value={gstPercent}
                  onChange={(e) => setGstPercent(e.target.value)}
                  hint="0 for no GST"
                />
                <Input
                  label="Due Date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Notes
                </label>
                <textarea
                  placeholder="Any notes for the customer…"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-gray-200 rounded-xl placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
                />
              </div>
            </div>
          </Card>
          <Card className="bg-gray-900 border-gray-800">
            <h2 className="text-sm font-semibold text-gray-300 mb-3">
              Invoice Summary
            </h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">Subtotal</span>
                <span className="text-sm font-semibold text-gray-200">
                  {fmt(totals.subtotal)}
                </span>
              </div>
              {totals.gst > 0 && (
                <div className="flex justify-between">
                  <span className="text-sm text-gray-400">
                    GST ({gstPercent}%)
                  </span>
                  <span className="text-sm font-semibold text-gray-200">
                    {fmt(totals.gst)}
                  </span>
                </div>
              )}
              <div className="border-t border-gray-700 my-2" />
              <div className="flex justify-between">
                <span className="text-white font-medium">Total</span>
                <span className="font-semibold text-white text-lg">
                  {fmt(totals.total)}
                </span>
              </div>
              <div className="border-t border-gray-700 my-2" />
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-400">Profit</span>
                <div>
                  <span
                    className={`font-semibold text-sm ${totals.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}
                  >
                    {fmt(totals.profit)}
                  </span>
                  <span className="text-xs text-gray-500 ml-1.5">
                    ({totals.margin.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>
          </Card>
          <div className="flex gap-3 pb-4">
            <Button
              type="button"
              variant="secondary"
              fullWidth
              onClick={() => router.back()}
            >
              Cancel
            </Button>
            <Button type="submit" fullWidth loading={isMutating} size="lg">
              Create Invoice
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
