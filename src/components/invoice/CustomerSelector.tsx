'use client';
import { useState, useEffect, useRef } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Spinner } from '@/components/ui/Spinner';
interface Customer {
  id: string;
  name: string;
  phone: string | null;
}
interface Props {
  value?: Customer | null;
  onChange: (c: Customer) => void;
  error?: string;
}
export function CustomerSelector({ value, onChange, error }: Props) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveError, setSaveError] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      const res = await fetch(
        `/api/customers?search=${encodeURIComponent(query)}`
      );
      const j = await res.json();
      setResults(j.data || []);
      setLoading(false);
    }, 300);
    return () => clearTimeout(t);
  }, [query]);
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);
  const handleCreate = async () => {
    if (!newName.trim()) {
      setSaveError('Name is required');
      return;
    }
    setSaveLoading(true);
    setSaveError('');
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName, phone: newPhone }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error);
      onChange(j.data);
      setCreating(false);
      setOpen(false);
      setQuery('');
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Failed');
    } finally {
      setSaveLoading(false);
    }
  };
  if (value)
    return (
      <div className="flex items-center justify-between bg-brand-50 border border-brand-100 rounded-xl px-4 py-3">
        <div>
          <p className="font-medium text-brand-900 text-sm">{value.name}</p>
          {value.phone && (
            <p className="text-xs text-brand-600">{value.phone}</p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onChange(null as unknown as Customer)}
          className="text-brand-400 hover:text-brand-600 text-xs underline"
        >
          Change
        </button>
      </div>
    );
  return (
    <div ref={ref} className="relative">
      <Input
        label="Customer"
        placeholder="Search customer name or phone…"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        error={error}
      />
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-gray-200 rounded-xl shadow-lg z-20 max-h-64 overflow-y-auto">
          {loading && (
            <div className="flex justify-center py-4">
              <Spinner className="h-4 w-4" />
            </div>
          )}
          {!loading &&
            results.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  onChange(c);
                  setOpen(false);
                  setQuery('');
                }}
                className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-50 last:border-0"
              >
                <p className="text-sm font-medium text-gray-900">{c.name}</p>
                {c.phone && <p className="text-xs text-gray-400">{c.phone}</p>}
              </button>
            ))}
          {!loading && query && results.length === 0 && !creating && (
            <div className="px-4 py-3 text-sm text-gray-500">
              No customer found.{' '}
              <button
                type="button"
                onClick={() => {
                  setCreating(true);
                  setNewName(query);
                }}
                className="text-brand-600 font-medium hover:underline"
              >
                Create &quot;{query}&quot;
              </button>
            </div>
          )}
          {creating && (
            <div className="p-3 border-t border-gray-100 space-y-2">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                New Customer
              </p>
              {saveError && <p className="text-xs text-red-500">{saveError}</p>}
              <Input
                placeholder="Full name *"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <Input
                placeholder="Phone (optional)"
                type="tel"
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                maxLength={10}
                prefix="+91"
              />
              <div className="flex gap-2 pt-1">
                <Button
                  size="sm"
                  loading={saveLoading}
                  onClick={handleCreate}
                  className="flex-1"
                >
                  Save Customer
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setCreating(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
