'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useCurrency } from '@/lib/currency';
import type { CarFilters, SortField } from '@/types';

interface FilterMeta {
  brands: { id: number; name: string; slug: string }[];
  fuel_types: string[];
  body_styles: string[];
  price_min: number;
  price_max: number;
  year_min: number;
  year_max: number;
}

interface FilterPanelProps {
  filters: CarFilters;
  sort: SortField;
  total: number;
  onFiltersChange: (f: CarFilters) => void;
  onSortChange: (s: SortField) => void;
}

const SORT_OPTIONS: { value: SortField; label: string }[] = [
  { value: 'name_asc',         label: 'Name A–Z' },
  { value: 'price_asc',        label: 'Price: Low → High' },
  { value: 'price_desc',       label: 'Price: High → Low' },
  { value: 'hp_desc',          label: 'Most Powerful' },
  { value: 'rating_desc',      label: 'Top Rated' },
  { value: 'year_desc',        label: 'Newest First' },
  { value: 'acceleration_asc', label: 'Fastest 0–100' },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="border-b border-[hsl(var(--line))] pb-4 mb-4 last:border-0 last:mb-0 last:pb-0">
      <button onClick={() => setOpen(v => !v)}
        className="flex items-center justify-between w-full mb-3 group"
      >
        <span className="text-[11px] font-bold text-[hsl(var(--ink-3))] uppercase tracking-widest">{title}</span>
        {open ? <ChevronUp size={13} className="text-[hsl(var(--ink-3))]" /> : <ChevronDown size={13} className="text-[hsl(var(--ink-3))]" />}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PillGroup({ options, value, onChange }: {
  options: { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map(opt => (
        <button key={opt.value}
          onClick={() => onChange(value === opt.value ? '' : opt.value)}
          className={cn(
            'px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-150',
            value === opt.value
              ? 'bg-[hsl(var(--accent))] text-white shadow-sm'
              : 'bg-[hsl(var(--overlay))] text-[hsl(var(--ink-2))] hover:bg-[hsl(var(--line))] hover:text-[hsl(var(--ink))]'
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export default function FilterPanel({ filters, sort, total, onFiltersChange, onSortChange }: FilterPanelProps) {
  const [meta, setMeta] = useState<FilterMeta | null>(null);
  const [showPanel, setShowPanel] = useState(false);
  const { format } = useCurrency();

  useEffect(() => {
    fetch('/api/filter').then(r => r.json()).then(setMeta).catch(() => {});
  }, []);

  const update = (partial: Partial<CarFilters>) => onFiltersChange({ ...filters, ...partial });

  const hasFilters = !!(
    filters.brand || filters.fuel_type || filters.body_style ||
    filters.price_min || filters.price_max || filters.year_min || filters.year_max
  );

  const clearAll = () => onFiltersChange({});

  const priceMin = meta?.price_min ?? 0;
  const priceMax = meta?.price_max ?? 500000;

  return (
    <div className="space-y-3">
      {/* Top bar: sort + filter toggle + count */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* Sort */}
        <div className="relative flex-shrink-0">
          <select
            value={sort}
            onChange={e => onSortChange(e.target.value as SortField)}
            className="h-10 pl-3 pr-8 rounded-xl text-sm font-medium appearance-none cursor-pointer
              input-base min-w-[180px]"
          >
            {SORT_OPTIONS.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[hsl(var(--ink-3))] pointer-events-none" />
        </div>

        {/* Filter toggle */}
        <button
          onClick={() => setShowPanel(v => !v)}
          className={cn(
            'h-10 px-4 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all',
            showPanel || hasFilters
              ? 'bg-[hsl(var(--accent))] text-white'
              : 'input-base text-[hsl(var(--ink-2))] hover:text-[hsl(var(--ink))]'
          )}
        >
          <SlidersHorizontal size={15} />
          Filters
          {hasFilters && (
            <span className="w-4 h-4 rounded-full bg-white/25 text-[10px] font-bold flex items-center justify-center">!</span>
          )}
        </button>

        {/* Result count + clear */}
        <div className="flex items-center gap-3 ml-auto">
          <p className="text-sm text-[hsl(var(--ink-2))]">
            <span className="font-bold text-[hsl(var(--ink))] font-mono">{total.toLocaleString()}</span> cars
          </p>
          {hasFilters && (
            <button onClick={clearAll}
              className="text-xs text-[hsl(var(--accent))] font-semibold hover:underline flex items-center gap-1"
            >
              <X size={12} /> Clear
            </button>
          )}
        </div>
      </div>

      {/* Expandable filter panel */}
      <AnimatePresence>
        {showPanel && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <div className="p-5 bg-[hsl(var(--surface))] rounded-3xl border border-[hsl(var(--line))] shadow-card">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Brand */}
                <Section title="Brand">
                  {meta ? (
                    <PillGroup
                      options={[
                        { label: 'All', value: '' },
                        ...meta.brands.map(b => ({ label: b.name, value: b.slug })),
                      ]}
                      value={filters.brand ?? ''}
                      onChange={v => update({ brand: v || undefined })}
                    />
                  ) : (
                    <div className="flex gap-2 flex-wrap">
                      {[...Array(6)].map((_, i) => <div key={i} className="h-8 w-16 skeleton rounded-xl" />)}
                    </div>
                  )}
                </Section>

                {/* Fuel type */}
                <Section title="Fuel Type">
                  {meta ? (
                    <PillGroup
                      options={[
                        { label: 'All', value: '' },
                        ...meta.fuel_types.map(f => ({ label: f, value: f })),
                      ]}
                      value={filters.fuel_type ?? ''}
                      onChange={v => update({ fuel_type: (v as CarFilters['fuel_type']) || undefined })}
                    />
                  ) : (
                    <div className="flex gap-2 flex-wrap">
                      {[...Array(4)].map((_, i) => <div key={i} className="h-8 w-20 skeleton rounded-xl" />)}
                    </div>
                  )}
                </Section>

                {/* Body style */}
                <Section title="Body Style">
                  {meta ? (
                    <PillGroup
                      options={[
                        { label: 'All', value: '' },
                        ...meta.body_styles.map(b => ({ label: b, value: b })),
                      ]}
                      value={filters.body_style ?? ''}
                      onChange={v => update({ body_style: (v as CarFilters['body_style']) || undefined })}
                    />
                  ) : (
                    <div className="flex gap-2 flex-wrap">
                      {[...Array(5)].map((_, i) => <div key={i} className="h-8 w-20 skeleton rounded-xl" />)}
                    </div>
                  )}
                </Section>

                {/* Price range */}
                <div className="md:col-span-2 lg:col-span-3">
                  <Section title="Price Range (USD)">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-mono font-semibold text-[hsl(var(--ink))]">
                          {format(filters.price_min ?? priceMin)}
                        </span>
                        <span className="text-[hsl(var(--ink-3))] text-xs">—</span>
                        <span className="font-mono font-semibold text-[hsl(var(--ink))]">
                          {format(filters.price_max ?? priceMax)}
                        </span>
                      </div>
                      <input type="range"
                        min={priceMin} max={priceMax} step={1000}
                        value={filters.price_min ?? priceMin}
                        onChange={e => update({ price_min: Math.min(+e.target.value, (filters.price_max ?? priceMax) - 1000) || undefined })}
                      />
                      <input type="range"
                        min={priceMin} max={priceMax} step={1000}
                        value={filters.price_max ?? priceMax}
                        onChange={e => update({ price_max: Math.max(+e.target.value, (filters.price_min ?? priceMin) + 1000) || undefined })}
                      />
                    </div>
                  </Section>
                </div>

                {/* Year range */}
                <Section title="Year">
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      placeholder={String(meta?.year_min ?? 2000)}
                      value={filters.year_min ?? ''}
                      onChange={e => update({ year_min: e.target.value ? +e.target.value : undefined })}
                      className="w-full h-9 px-3 text-sm input-base"
                    />
                    <span className="text-[hsl(var(--ink-3))] text-sm flex-shrink-0">–</span>
                    <input
                      type="number"
                      placeholder={String(meta?.year_max ?? 2025)}
                      value={filters.year_max ?? ''}
                      onChange={e => update({ year_max: e.target.value ? +e.target.value : undefined })}
                      className="w-full h-9 px-3 text-sm input-base"
                    />
                  </div>
                </Section>

                {/* Horsepower */}
                <Section title="Horsepower">
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      placeholder="Min HP"
                      value={filters.hp_min ?? ''}
                      onChange={e => update({ hp_min: e.target.value ? +e.target.value : undefined })}
                      className="w-full h-9 px-3 text-sm input-base"
                    />
                    <span className="text-[hsl(var(--ink-3))] text-sm flex-shrink-0">–</span>
                    <input
                      type="number"
                      placeholder="Max HP"
                      value={filters.hp_max ?? ''}
                      onChange={e => update({ hp_max: e.target.value ? +e.target.value : undefined })}
                      className="w-full h-9 px-3 text-sm input-base"
                    />
                  </div>
                </Section>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
