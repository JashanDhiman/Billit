import { InvoiceStatus, PaymentMethod } from '@prisma/client';
export interface InvoiceItemInput {
  name: string;
  quantity: number;
  unit?: string;
  sellingPrice: number;
  costPrice: number;
}
export interface CreateInvoiceInput {
  customerId: string;
  items: InvoiceItemInput[];
  gstPercent?: number;
  notes?: string;
  dueDate?: string;
}
export interface RecordPaymentInput {
  amount: number;
  method: PaymentMethod;
  note?: string;
  upiRef?: string;
}
export interface InvoiceItemResponse {
  id: string;
  name: string;
  quantity: number;
  unit: string | null;
  sellingPrice: number;
  costPrice: number;
  lineTotal: number;
  lineProfit: number;
}
export interface PaymentResponse {
  id: string;
  amount: number;
  method: PaymentMethod;
  note: string | null;
  upiRef: string | null;
  paidAt: string;
}
export interface CustomerSummary {
  id: string;
  name: string;
  phone: string | null;
}
export interface UserSummary {
  id: string;
  businessName: string;
  ownerName: string;
  upiId: string | null;
}
export interface InvoiceListItem {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  customer: CustomerSummary;
  totalAmount: number;
  paidAmount: number;
  dueAmount: number;
  totalProfit: number;
  createdAt: string;
  dueDate: string | null;
  itemCount: number;
}
export interface InvoiceDetail extends InvoiceListItem {
  subtotal: number;
  gstPercent: number;
  gstAmount: number;
  totalCost: number;
  notes: string | null;
  items: InvoiceItemResponse[];
  payments: PaymentResponse[];
  upiLink: string | null;
  whatsappUrl: string | null;
  user: UserSummary;
}
