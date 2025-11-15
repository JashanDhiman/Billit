export default function InvoicesLoading() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-5 space-y-4 animate-pulse">
      <div className="h-10 bg-gray-100 rounded-xl" />
      <div className="flex gap-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-8 w-16 bg-gray-100 rounded-xl" />
        ))}
      </div>
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-2xl border border-gray-100 p-4 flex justify-between items-start"
        >
          <div className="space-y-2">
            <div className="h-4 w-32 bg-gray-100 rounded-lg" />
            <div className="h-3 w-48 bg-gray-100 rounded-lg" />
          </div>
          <div className="space-y-2 text-right">
            <div className="h-4 w-16 bg-gray-100 rounded-lg" />
            <div className="h-3 w-12 bg-gray-100 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}
