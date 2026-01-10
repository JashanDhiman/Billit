import { z } from 'zod';
export const signupSchema = z.object({
  email: z.string().email('Enter a valid email').toLowerCase(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  businessName: z.string().min(2).max(100),
  ownerName: z.string().min(2).max(100),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number')
    .optional()
    .or(z.literal('')),
});
export const loginSchema = z.object({
  email: z.string().email('Enter a valid email').toLowerCase(),
  password: z.string().min(1, 'Password is required'),
});
export const invoiceItemSchema = z.object({
  name: z.string().min(1, 'Item name required').max(200),
  quantity: z.number().positive('Quantity must be > 0'),
  unit: z.string().max(20).optional(),
  sellingPrice: z.number().min(0),
  costPrice: z.number().min(0),
});
export const createInvoiceSchema = z.object({
  customerId: z.string().min(1, 'Customer required'),
  items: z.array(invoiceItemSchema).min(1, 'Add at least one item'),
  gstPercent: z.number().min(0).max(100).default(0),
  notes: z.string().max(500).optional(),
  dueDate: z.string().optional(),
});
export const recordPaymentSchema = z.object({
  amount: z.number().positive('Amount must be > 0'),
  method: z.enum(['CASH', 'UPI', 'BANK_TRANSFER', 'OTHER']),
  note: z.string().max(200).optional(),
  upiRef: z.string().max(100).optional(),
});
export const createCustomerSchema = z.object({
  name: z.string().min(1, 'Name required').max(100),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit number')
    .optional()
    .or(z.literal('')),
  email: z.string().email().optional().or(z.literal('')),
  address: z.string().max(300).optional(),
});
export const createProductSchema = z.object({
  name: z.string().min(1).max(200),
  unit: z.string().max(20).optional(),
  sellingPrice: z.number().min(0),
  costPrice: z.number().min(0),
});

export const profileUpdateSchema = z.object({
  businessName: z.string().min(2).max(100),
  ownerName: z.string().min(2).max(100),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number')
    .optional()
    .or(z.literal('')),
  address: z.string().max(300).optional(),
  gstin: z.string().max(15).optional(),
  upiId: z.string().max(50).optional(),
});
