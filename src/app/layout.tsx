import type { Metadata } from 'next';
import { AuthProvider } from '@/context/AuthContext';
import './globals.css';
export const metadata: Metadata = {
  title: 'Billit – Smart Billing for Indian Businesses',
  description:
    'Create invoices, track payments, and monitor profit in real time.',
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
