export default function CarLoading() {
  return (
    <div className="min-h-screen pt-[60px]">
      <div className="skeleton w-full" style={{ height: 'clamp(260px, 48vw, 560px)' }} />
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 -mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8 py-8">
        <div className="lg:col-span-2 space-y-5">
          <div className="h-48 skeleton rounded-3xl" />
          <div className="h-80 skeleton rounded-3xl" />
        </div>
        <div className="h-72 skeleton rounded-3xl" />
      </div>
    </div>
  );
}
