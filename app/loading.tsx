export default function Loading() {
  return (
    <div className="min-h-screen pt-[60px]">
      {/* Hero skeleton */}
      <div className="pt-24 pb-16 max-w-screen-xl mx-auto px-4 sm:px-6">
        <div className="space-y-4 max-w-xl">
          <div className="h-4 skeleton rounded-full w-40" />
          <div className="h-16 skeleton rounded-2xl w-full" />
          <div className="h-16 skeleton rounded-2xl w-4/5" />
          <div className="h-5 skeleton rounded-full w-80 mt-4" />
        </div>
      </div>
      {/* Grid skeleton */}
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 pb-20">
        <div className="h-10 skeleton rounded-xl w-full mb-8" />
        <div className="cars-grid">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="bg-[hsl(var(--surface))] rounded-3xl overflow-hidden border border-[hsl(var(--line))]">
              <div className="skeleton rounded-none" style={{ aspectRatio: '16/10' }} />
              <div className="p-4 space-y-3">
                <div className="h-2.5 skeleton rounded-full w-16" />
                <div className="h-5 skeleton rounded-lg w-36" />
                <div className="flex gap-3">
                  <div className="h-3 skeleton rounded-full w-14" />
                  <div className="h-3 skeleton rounded-full w-16" />
                </div>
                <div className="h-6 skeleton rounded-lg w-28" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
