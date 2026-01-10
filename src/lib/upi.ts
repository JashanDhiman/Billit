export function generateUPILink({
  upiId,
  payeeName,
  amount,
  invoiceNumber,
}: {
  upiId: string;
  payeeName: string;
  amount: number;
  invoiceNumber: string;
}): string {
  const p = new URLSearchParams({
    pa: upiId,
    pn: payeeName,
    am: amount.toFixed(2),
    cu: 'INR',
    tn: `Payment for ${invoiceNumber}`,
  });
  return `upi://pay?${p.toString()}`;
}
