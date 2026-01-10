export function generateWhatsAppUrl({
  phone,
  businessName,
  invoiceNumber,
  totalAmount,
  dueAmount,
  appUrl,
}: {
  phone: string;
  businessName: string;
  invoiceNumber: string;
  totalAmount: number;
  dueAmount: number;
  appUrl: string;
}): string {
  const normalized = phone.replace(/\D/g, '');
  const withCode = normalized.startsWith('91') ? normalized : `91${normalized}`;
  const msg = [
    `Hello! Here is your invoice from *${businessName}*`,
    ``,
    `Invoice No: *${invoiceNumber}*`,
    `Total Amount: *₹${totalAmount.toFixed(2)}*`,
    dueAmount > 0
      ? `Amount Due: *₹${dueAmount.toFixed(2)}*`
      : `Status: *PAID ✓*`,
    ``,
    `View Invoice: ${appUrl}/invoice/${invoiceNumber}`,
    ``,
    `Thank you for your business! 🙏`,
  ].join('\n');
  return `https://wa.me/${withCode}?text=${encodeURIComponent(msg)}`;
}
