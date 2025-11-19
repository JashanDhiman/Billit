import useSWR from 'swr';
import useSWRMutation from 'swr/mutation';
import { InvoiceStatus } from '@prisma/client';
import {
  CreateInvoiceInput,
  RecordPaymentInput,
  InvoiceListItem,
  InvoiceDetail,
} from '@/types/invoice';
import { PaginatedResponse, ApiSuccess } from '@/types/api';
const fetcher = (url: string) =>
  fetch(url).then((r) => {
    if (!r.ok) throw new Error('Failed');
    return r.json();
  });
export function useInvoices(params?: {
  status?: InvoiceStatus;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const q = new URLSearchParams();
  if (params?.status) q.set('status', params.status);
  if (params?.search) q.set('search', params.search);
  if (params?.page) q.set('page', String(params.page));
  if (params?.pageSize) q.set('pageSize', String(params.pageSize));
  return useSWR<PaginatedResponse<InvoiceListItem>>(
    `/api/invoices?${q.toString()}`,
    fetcher
  );
}
export function useInvoice(id: string | null) {
  return useSWR<ApiSuccess<InvoiceDetail>>(
    id ? `/api/invoices/${id}` : null,
    fetcher
  );
}
async function createInvoiceFn(
  url: string,
  { arg }: { arg: CreateInvoiceInput }
) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(arg),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed');
  return json;
}
export function useCreateInvoice() {
  return useSWRMutation('/api/invoices', createInvoiceFn);
}
async function recordPaymentFn(
  url: string,
  { arg }: { arg: RecordPaymentInput }
) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(arg),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || 'Failed');
  return json;
}
export function useRecordPayment(invoiceId: string) {
  return useSWRMutation(`/api/invoices/${invoiceId}/payment`, recordPaymentFn);
}
export function useCustomers(search?: string) {
  const q = search ? `?search=${encodeURIComponent(search)}` : '';
  return useSWR(`/api/customers${q}`, fetcher);
}
export function useProducts(search?: string) {
  const q = search ? `?search=${encodeURIComponent(search)}` : '';
  return useSWR(`/api/products${q}`, fetcher);
}
