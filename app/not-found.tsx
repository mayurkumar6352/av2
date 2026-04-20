import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen pt-[60px] flex items-center justify-center">
      <div className="text-center px-4">
        <p className="font-display text-[120px] sm:text-[180px] leading-none text-[hsl(var(--line))] select-none">
          404
        </p>
        <h1 className="font-display text-[32px] text-[hsl(var(--ink))] mb-3 -mt-6">
          PAGE NOT FOUND
        </h1>
        <p className="text-[hsl(var(--ink-2))] text-sm mb-8 max-w-xs mx-auto leading-relaxed">
          The car or page you&apos;re looking for doesn&apos;t exist or has been removed.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl btn-primary text-sm"
        >
          Back to Explore
        </Link>
      </div>
    </div>
  );
}
