import { PrismaClient, InvoiceStatus, PaymentMethod } from '@prisma/client';
import bcrypt from 'bcryptjs';
const prisma = new PrismaClient();
async function main() {
  console.log('🌱 Seeding...');
  const passwordHash = await bcrypt.hash('demo1234', 12);
  const user = await prisma.user.upsert({
    where: { email: 'demo@billit.in' },
    update: {},
    create: {
      email: 'demo@billit.in',
      passwordHash,
      businessName: 'Sharma General Store',
      ownerName: 'Ramesh Sharma',
      phone: '9876543210',
      address: '123 Main Market, Ludhiana, Punjab',
      gstin: '03AABCS1429B1ZB',
      upiId: 'ramesh@paytm',
    },
  });
  const [c1, c2, c3] = await Promise.all([
    prisma.customer.upsert({
      where: { id: 'cust_001' },
      update: {},
      create: {
        id: 'cust_001',
        userId: user.id,
        name: 'Suresh Kumar',
        phone: '9812345678',
      },
    }),
    prisma.customer.upsert({
      where: { id: 'cust_002' },
      update: {},
      create: {
        id: 'cust_002',
        userId: user.id,
        name: 'Priya Mehta',
        phone: '9987654321',
        email: 'priya@gmail.com',
      },
    }),
    prisma.customer.upsert({
      where: { id: 'cust_003' },
      update: {},
      create: {
        id: 'cust_003',
        userId: user.id,
        name: 'Ajay Singh',
        phone: '9876501234',
      },
    }),
  ]);
  await prisma.invoice.deleteMany({ where: { userId: user.id } });
  await prisma.invoice.create({
    data: {
      userId: user.id,
      customerId: c1.id,
      invoiceNumber: 'INV-0001',
      status: InvoiceStatus.PAID,
      subtotal: 850,
      gstPercent: 5,
      gstAmount: 42.5,
      totalAmount: 892.5,
      paidAmount: 892.5,
      dueAmount: 0,
      totalCost: 700,
      totalProfit: 150,
      items: {
        create: [
          {
            name: 'Basmati Rice',
            quantity: 10,
            unit: 'kg',
            sellingPrice: 85,
            costPrice: 70,
            lineTotal: 850,
            lineProfit: 150,
          },
        ],
      },
      payments: {
        create: [
          {
            amount: 892.5,
            method: PaymentMethod.UPI,
            note: 'Paid via GPay',
            paidAt: new Date(),
          },
        ],
      },
    },
  });
  await prisma.invoice.create({
    data: {
      userId: user.id,
      customerId: c2.id,
      invoiceNumber: 'INV-0002',
      status: InvoiceStatus.PARTIAL,
      subtotal: 480,
      gstPercent: 0,
      gstAmount: 0,
      totalAmount: 480,
      paidAmount: 200,
      dueAmount: 280,
      totalCost: 400,
      totalProfit: 80,
      items: {
        create: [
          {
            name: 'Toor Dal',
            quantity: 2,
            unit: 'kg',
            sellingPrice: 120,
            costPrice: 100,
            lineTotal: 240,
            lineProfit: 40,
          },
          {
            name: 'Cooking Oil',
            quantity: 1.5,
            unit: 'litre',
            sellingPrice: 160,
            costPrice: 140,
            lineTotal: 240,
            lineProfit: 30,
          },
        ],
      },
      payments: {
        create: [
          {
            amount: 200,
            method: PaymentMethod.CASH,
            note: 'Advance paid',
            paidAt: new Date(),
          },
        ],
      },
    },
  });
  await prisma.invoice.create({
    data: {
      userId: user.id,
      customerId: c3.id,
      invoiceNumber: 'INV-0003',
      status: InvoiceStatus.UNPAID,
      subtotal: 320,
      gstPercent: 5,
      gstAmount: 16,
      totalAmount: 336,
      paidAmount: 0,
      dueAmount: 336,
      totalCost: 280,
      totalProfit: 40,
      items: {
        create: [
          {
            name: 'Cooking Oil',
            quantity: 2,
            unit: 'litre',
            sellingPrice: 160,
            costPrice: 140,
            lineTotal: 320,
            lineProfit: 40,
          },
        ],
      },
    },
  });
  await prisma.customer.update({
    where: { id: c2.id },
    data: { totalDue: 280 },
  });
  await prisma.customer.update({
    where: { id: c3.id },
    data: { totalDue: 336 },
  });
  console.log('🎉 Seed done! Login: demo@billit.in / demo1234');
}
main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
