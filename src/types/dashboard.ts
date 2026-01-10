export interface DashboardStats {
  today: { revenue: number; profit: number; invoiceCount: number };
  pending: { amount: number; invoiceCount: number };
  totalCustomers: number;
  recentInvoices: RecentInvoice[];
}
export interface RecentInvoice {
  id: string;
  invoiceNumber: string;
  status: string;
  totalAmount: number;
  dueAmount: number;
  createdAt: string;
  customer: { name: string };
}
