export default function Loading() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 space-y-5 animate-pulse">
      <div className="space-y-2">
        <div className="h-6 w-48 bg-gray-100 rounded-xl" />
        <div className="h-4 w-32 bg-gray-100 rounded-xl" />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-gray-100 p-4 space-y-3"
          >
            <div className="w-9 h-9 bg-gray-100 rounded-xl" />
            <div className="h-3 w-20 bg-gray-100 rounded-lg" />
            <div className="h-7 w-24 bg-gray-100 rounded-xl" />
            <div className="h-3 w-16 bg-gray-100 rounded-lg" />
          </div>
        ))}
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-gray-100">
          <div className="h-4 w-36 bg-gray-100 rounded-lg" />
        </div>
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between px-5 py-3.5 border-b border-gray-50 last:border-0"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gray-100 rounded-xl" />
              <div className="space-y-1.5">
                <div className="h-3.5 w-28 bg-gray-100 rounded-lg" />
                <div className="h-3 w-20 bg-gray-100 rounded-lg" />
              </div>
            </div>
            <div className="h-4 w-16 bg-gray-100 rounded-lg" />
          </div>
        ))}
      </div>
    </div>
  );
}
