import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-brand-600 flex items-center justify-center mx-auto mb-6">
        <span className="text-white text-2xl font-bold">B</span>
      </div>
      <h1 className="text-6xl font-black text-gray-900 mb-3">404</h1>
      <p className="text-lg font-semibold text-gray-700 mb-2">Page not found</p>
      <p className="text-sm text-gray-400 mb-8 max-w-xs">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link
        href="/"
        className="px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-medium text-sm rounded-xl transition-colors"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
