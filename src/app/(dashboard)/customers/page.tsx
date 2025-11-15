'use client';
import { useState } from 'react';
import Link from 'next/link';
import { TopBar } from '@/components/layout/TopBar';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
import { useCustomers } from '@/hooks/useInvoices';
import { useSWRConfig } from 'swr';
const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
interface C {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  totalDue: number;
  invoiceCount: number;
}
export default function CustomersPage() {
  const { mutate } = useSWRConfig();
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const { data, isLoading } = useCustomers(search || undefined);
  const customers: C[] = data?.data ?? [];
  const set =
    (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((p) => ({ ...p, [k]: e.target.value }));
  const handleAdd = async () => {
    if (!form.name.trim()) {
      setFormError('Name is required');
      return;
    }
    setSaving(true);
    setFormError('');
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      mutate('/api/customers');
      setAddOpen(false);
      setForm({ name: '', phone: '', email: '' });
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setSaving(false);
    }
  };
  return (
    <div>
      <TopBar
        title="Customers"
        action={
          <button
            onClick={() => setAddOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium rounded-xl transition-colors"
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
            <span className="hidden sm:inline">Add Customer</span>
          </button>
        }
      />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-5 space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl border border-gray-100 p-4">
            <p className="text-xs text-gray-400 mb-1">Total Customers</p>
            <p className="text-2xl font-bold text-gray-900">
              {customers.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-gray-100 p-4">
            <p className="text-xs text-gray-400 mb-1">With Pending Due</p>
            <p className="text-2xl font-bold text-amber-600">
              {customers.filter((c) => c.totalDue > 0).length}
            </p>
          </div>
        </div>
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
            placeholder="Search customers…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent"
          />
        </div>
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Spinner className="h-6 w-6" />
          </div>
        ) : customers.length === 0 ? (
          <Card>
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-2xl bg-purple-50 flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-purple-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <p className="font-semibold text-gray-700">No customers yet</p>
              <p className="text-sm text-gray-400 mt-1 mb-4">
                Add your first customer to get started
              </p>
              <Button onClick={() => setAddOpen(true)} size="sm">
                Add Customer
              </Button>
            </div>
          </Card>
        ) : (
          <Card padding="none">
            <div className="divide-y divide-gray-50">
              {customers.map((c) => (
                <div key={c.id} className="px-4 sm:px-5 py-3.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 rounded-xl bg-purple-50 flex items-center justify-center flex-shrink-0 text-purple-600 font-bold">
                        {c.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900 text-sm truncate">
                          {c.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                          {c.phone && (
                            <span className="text-xs text-gray-400">
                              {c.phone}
                            </span>
                          )}
                          {c.email && (
                            <span className="text-xs text-gray-400 truncate max-w-[140px]">
                              {c.email}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {c.invoiceCount} invoice
                          {c.invoiceCount !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      {c.totalDue > 0 ? (
                        <div className="text-right">
                          <p className="text-sm font-bold text-red-600">
                            {fmt(c.totalDue)}
                          </p>
                          <p className="text-xs text-gray-400">due</p>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-green-600">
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
                              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          <span className="text-xs font-medium">Clear</span>
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Link
                          href={`/invoices/new?customerId=${c.id}`}
                          className="p-1.5 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"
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
                        </Link>
                        {c.phone && (
                          <a
                            href={`https://wa.me/91${c.phone.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          >
                            <svg
                              className="w-4 h-4"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                            >
                              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z" />
                              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.126.556 4.116 1.516 5.853L.082 23.51a.5.5 0 00.609.608l5.742-1.462A11.945 11.945 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.908 0-3.694-.524-5.218-1.432l-.374-.222-3.88.988.982-3.79-.241-.387A9.96 9.96 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
                            </svg>
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add Customer"
      >
        <div className="space-y-4">
          {formError && (
            <p className="text-sm text-red-500 bg-red-50 rounded-xl px-3 py-2">
              {formError}
            </p>
          )}
          <Input
            label="Full Name *"
            placeholder="Ramesh Kumar"
            value={form.name}
            onChange={set('name')}
            autoFocus
          />
          <Input
            label="Mobile Number"
            type="tel"
            placeholder="9876543210"
            value={form.phone}
            onChange={set('phone')}
            prefix="+91"
            maxLength={10}
            hint="Used for WhatsApp reminders"
          />
          <Input
            label="Email (optional)"
            type="email"
            placeholder="customer@email.com"
            value={form.email}
            onChange={set('email')}
          />
          <Button fullWidth size="lg" loading={saving} onClick={handleAdd}>
            Save Customer
          </Button>
        </div>
      </Modal>
    </div>
  );
}
