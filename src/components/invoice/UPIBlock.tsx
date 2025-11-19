'use client';
import { useState } from 'react';
import QRCode from 'react-qr-code';
interface UPIBlockProps {
  upiLink: string;
  amount: number;
  invoiceNumber: string;
  upiId: string;
}
export function UPIBlock({
  upiLink,
  amount,
  invoiceNumber,
  upiId,
}: UPIBlockProps) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      <div className="px-4 sm:px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
        <h3 className="font-semibold text-gray-900 text-sm">Pay via UPI</h3>
        <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded-lg font-mono">
          {invoiceNumber}
        </span>
      </div>
      <div className="p-5">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="bg-white p-3 rounded-2xl border-2 border-gray-100 flex-shrink-0">
            <QRCode
              value={upiLink}
              size={140}
              bgColor="#ffffff"
              fgColor="#1e3a5f"
              level="M"
            />
          </div>
          <div className="flex-1 w-full space-y-3">
            <div className="bg-green-50 rounded-xl px-4 py-3 text-center sm:text-left">
              <p className="text-xs text-green-600 font-medium mb-0.5">
                Amount Due
              </p>
              <p className="text-2xl font-bold text-green-700">
                ₹{amount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-3 py-2.5">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-400 mb-0.5">UPI ID</p>
                <p className="text-sm font-mono font-medium text-gray-900 truncate">
                  {upiId}
                </p>
              </div>
              <button
                onClick={handleCopy}
                className="flex-shrink-0 text-xs text-brand-600 font-medium bg-white border border-brand-100 px-2.5 py-1.5 rounded-lg hover:bg-brand-50 transition-colors"
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <a
              href={upiLink}
              className="flex items-center justify-center gap-2 w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium rounded-xl transition-colors"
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
                  d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z"
                />
              </svg>
              Open UPI App
            </a>
            <p className="text-xs text-center text-gray-400">
              Scan with GPay, PhonePe, Paytm, BHIM or any UPI app
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
