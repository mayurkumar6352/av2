'use client';

import { useState, useCallback, useRef, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import useSWR from 'swr';
import { ChevronLeft, ChevronRight, ArrowRight, Zap, Star, Car } from 'lucide-react';
import CarCard, { CarCardSkeleton } from '@/components/CarCard';
import FilterPanel from '@/components/FilterPanel';
import type { CarFilters, SortField, PaginatedResponse, CarListItem } from '@/types';

const PER_PAGE = 24;

const fetcher = (url: string) => fetch(url).then(r => { if (!r.ok) throw new Error('fetch failed'); return r.json(); });

function buildURL(filters: CarFilters, sort: SortField, page: number) {
  const p = new URLSearchParams();
  p.set('page', String(page));
  p.set('per_page', String(PER_PAGE));
  p.set('sort', sort);
  if (filters.brand)       p.set('brand', filters.brand);
  if (filters.fuel_type)   p.set('fuel_type', filters.fuel_type);
  if (filters.body_style)  p.set('body_style', filters.body_style);
  if (filters.price_min)   p.set('price_min', String(filters.price_min));
  if (filters.price_max)   p.set('price_max', String(filters.price_max));
  if (filters.year_min)    p.set('year_min', String(filters.year_min));
  if (filters.year_max)    p.set('year_max', String(filters.year_max));
  if (filters.hp_min)      p.set('hp_min', String(filters.hp_min));
  if (filters.hp_max)      p.set('hp_max', String(filters.hp_max));
  if (filters.search)      p.set('q', filters.search);
  return `/api/cars?${p.toString()}`;
}

function Pagination({ page, totalPages, onChange }: { page: number; totalPages: number; onChange: (p: number) => void }) {
  if (totalPages <= 1) return null;

  const pages: (number | '…')[] = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (page > 3) pages.push('…');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i);
    if (page < totalPages - 2) pages.push('…');
    pages.push(totalPages);
  }

  return (
    <div className="flex items-center justify-center gap-1.5 mt-10">
      <button onClick={() => onChange(page - 1)} disabled={page === 1}
        className="w-9 h-9 rounded-xl flex items-center justify-center text-[hsl(var(--ink-2))]
          hover:bg-[hsl(var(--surface))] hover:text-[hsl(var(--ink))] disabled:opacity-30 disabled:cursor-not-allowed transition-all border border-[hsl(var(--line))]"
      >
        <ChevronLeft size={16} />
      </button>
      {pages.map((p, i) => p === '…'
        ? <span key={`e${i}`} className="w-9 h-9 flex items-center justify-center text-[hsl(var(--ink-3))] text-sm">…</span>
        : (
          <button key={p} onClick={() => onChange(p as number)}
            className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all border ${
              p === page
                ? 'bg-[hsl(var(--accent))] text-white border-[hsl(var(--accent))]'
                : 'border-[hsl(var(--line))] text-[hsl(var(--ink-2))] hover:bg-[hsl(var(--surface))] hover:text-[hsl(var(--ink))]'
            }`}
          >
            {p}
          </button>
        )
      )}
      <button onClick={() => onChange(page + 1)} disabled={page === totalPages}
        className="w-9 h-9 rounded-xl flex items-center justify-center text-[hsl(var(--ink-2))]
          hover:bg-[hsl(var(--surface))] hover:text-[hsl(var(--ink))] disabled:opacity-30 disabled:cursor-not-allowed transition-all border border-[hsl(var(--line))]"
      >
        <ChevronRight size={16} />
      </button>
    </div>
  );
}

function HomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const gridRef = useRef<HTMLDivElement>(null);

  const [filters, setFilters] = useState<CarFilters>({
    search: searchParams.get('q') ?? undefined,
  });
  const [sort, setSort] = useState<SortField>('name_asc');
  const [page, setPage] = useState(1);

  const url = buildURL(filters, sort, page);
  const { data, isLoading } = useSWR<PaginatedResponse<CarListItem>>(url, fetcher, {
    keepPreviousData: true,
    revalidateOnFocus: false,
  });

  const handleFiltersChange = useCallback((f: CarFilters) => {
    setFilters(f);
    setPage(1);
  }, []);

  const handleSortChange = useCallback((s: SortField) => {
    setSort(s);
    setPage(1);
  }, []);

  const handlePageChange = (p: number) => {
    setPage(p);
    gridRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const cars = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.total_pages ?? 0;

  return (
    <div className="min-h-screen">
      {/* ── Hero ─────────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden pt-24 pb-16 md:pt-32 md:pb-20">
        {/* Background glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px]
            bg-[hsl(var(--accent)/0.07)] rounded-full blur-3xl" />
        </div>

        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 relative">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Eyebrow */}
            <div className="flex items-center gap-2.5 mb-5">
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full
                border border-[hsl(var(--accent)/0.3)] bg-[hsl(var(--accent)/0.06)]">
                <span className="w-1.5 h-1.5 rounded-full bg-[hsl(var(--accent))] animate-pulse" />
                <span className="text-xs font-semibold text-[hsl(var(--accent))]">200,000+ Vehicles</span>
              </div>
            </div>

            <h1 className="font-display text-[56px] sm:text-[80px] md:text-[100px] leading-[0.9]
              text-[hsl(var(--ink))] mb-4">
              FIND YOUR<br />
              <span className="text-gradient">PERFECT</span><br />
              DRIVE.
            </h1>

            <p className="text-[hsl(var(--ink-2))] text-lg md:text-xl max-w-lg mt-6 leading-relaxed">
              The world's most comprehensive car catalog.
              Filter, compare, and save your favourites — even offline.
            </p>

            {/* Stats */}
            <div className="flex flex-wrap items-center gap-8 mt-10">
              {[
                { icon: Car,  value: '200K+', label: 'Cars' },
                { icon: Star, value: '8.9',   label: 'Avg. Rating' },
                { icon: Zap,  value: '150+',  label: 'Brands' },
              ].map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[hsl(var(--surface))] border border-[hsl(var(--line))]
                    flex items-center justify-center flex-shrink-0">
                    <Icon size={16} className="text-[hsl(var(--accent))]" />
                  </div>
                  <div>
                    <p className="font-display text-[22px] leading-none text-[hsl(var(--ink))]">{value}</p>
                    <p className="text-[11px] text-[hsl(var(--ink-3))] uppercase tracking-widest">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── Main content ─────────────────────────────────────────────────────── */}
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 pb-20">

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
          className="mb-8"
        >
          <FilterPanel
            filters={filters}
            sort={sort}
            total={total}
            onFiltersChange={handleFiltersChange}
            onSortChange={handleSortChange}
          />
        </motion.div>

        {/* Grid anchor */}
        <div ref={gridRef} className="scroll-mt-24">
          {/* Loading state */}
          {isLoading && (
            <div className="cars-grid">
              {[...Array(PER_PAGE)].map((_, i) => <CarCardSkeleton key={i} />)}
            </div>
          )}

          {/* Empty state */}
          {!isLoading && cars.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-32 text-center"
            >
              <div className="w-20 h-20 rounded-3xl bg-[hsl(var(--surface))] border border-[hsl(var(--line))]
                flex items-center justify-center mb-5 shadow-card">
                <Car size={30} className="text-[hsl(var(--ink-3))]" />
              </div>
              <h3 className="font-display text-[32px] text-[hsl(var(--ink))] mb-2">No cars found</h3>
              <p className="text-[hsl(var(--ink-2))] text-sm mb-6 max-w-xs">
                Try adjusting your filters or broadening your search.
              </p>
              <button
                onClick={() => { handleFiltersChange({}); }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl btn-primary text-sm"
              >
                Clear all filters <ArrowRight size={14} />
              </button>
            </motion.div>
          )}

          {/* Car grid */}
          {!isLoading && cars.length > 0 && (
            <AnimatePresence mode="wait">
              <motion.div
                key={url}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25 }}
                className="cars-grid"
              >
                {cars.map((car, i) => (
                  <CarCard key={car.id} car={car} index={i} priority={i < 4} />
                ))}
              </motion.div>
            </AnimatePresence>
          )}

          {/* Pagination */}
          {!isLoading && (
            <Pagination page={page} totalPages={totalPages} onChange={handlePageChange} />
          )}
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense>
      <HomeContent />
    </Suspense>
  );
}
