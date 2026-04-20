'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { GitCompare, Plus, X, ExternalLink, Zap, ArrowLeft } from 'lucide-react';
import { useCompare } from '@/components/CompareContext';
import { useCurrency } from '@/lib/currency';
import { cn, getCarImage, FUEL_COLORS, formatAcceleration } from '@/lib/utils';
import type { CarListItem } from '@/types';
import useSWR from 'swr';

const fetcher = (url: string) => fetch(url).then(r => r.json());

const SPEC_ROWS: {
  label: string;
  key: keyof CarListItem;
  format?: (v: unknown, car: CarListItem, fmt: (n: number) => string) => string;
  highlight?: boolean;
}[] = [
  { label: 'Starting Price',  key: 'price_usd_min',      format: (v, _, fmt) => fmt(v as number),              highlight: true  },
  { label: 'Fuel Type',       key: 'fuel_type' },
  { label: 'Horsepower',      key: 'horsepower',          format: v => `${v} hp`,                               highlight: true  },
  { label: '0–100 km/h',      key: 'acceleration_0_100',  format: v => formatAcceleration(v as number | null),  highlight: true  },
  { label: 'Body Style',      key: 'body_style' },
  { label: 'Year',            key: 'year',                format: v => String(v) },
  { label: 'Rating',          key: 'rating',              format: v => (v != null ? `${Number(v).toFixed(1)} ★` : '—') },
];

function getBestIdx(cars: CarListItem[], key: keyof CarListItem, higherIsBetter = true): number {
  const vals = cars.map(c => Number(c[key]));
  if (vals.some(isNaN)) return -1;
  const best = higherIsBetter ? Math.max(...vals) : Math.min(...vals);
  return vals.indexOf(best);
}

function CarPickerModal({
  open, onClose, currentIds, onPick,
}: {
  open: boolean; onClose: () => void; currentIds: number[]; onPick: (car: CarListItem) => void;
}) {
  const [q, setQ] = useState('');
  const { data: results } = useSWR<CarListItem[]>(
    q.length >= 2 ? `/api/search?q=${encodeURIComponent(q)}` : null, fetcher
  );
  const available = (results ?? []).filter(c => !currentIds.includes(c.id));

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={e => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-full max-w-lg bg-[hsl(var(--surface))] rounded-3xl border border-[hsl(var(--line))]
              shadow-card-lg overflow-hidden max-h-[82vh] flex flex-col"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[hsl(var(--line))]">
              <h3 className="font-display text-[22px] leading-none text-[hsl(var(--ink))]">ADD A CAR</h3>
              <button onClick={onClose}
                className="w-8 h-8 rounded-xl hover:bg-[hsl(var(--overlay))] flex items-center justify-center
                  text-[hsl(var(--ink-3))] hover:text-[hsl(var(--ink))] transition-all">
                <X size={16} />
              </button>
            </div>
            <div className="px-5 py-3 border-b border-[hsl(var(--line))]">
              <input autoFocus type="text" placeholder="Search brand, model…" value={q}
                onChange={e => setQ(e.target.value)} className="w-full h-10 px-3.5 text-sm input-base" />
            </div>
            <div className="overflow-y-auto flex-1">
              {q.length < 2 ? (
                <p className="py-14 text-center text-sm text-[hsl(var(--ink-3))]">Type at least 2 characters…</p>
              ) : available.length === 0 ? (
                <p className="py-14 text-center text-sm text-[hsl(var(--ink-3))]">No results found</p>
              ) : (
                <div className="p-3 space-y-1">
                  {available.map(car => (
                    <button key={car.id}
                      onClick={() => { onPick(car); onClose(); setQ(''); }}
                      className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-[hsl(var(--overlay))]
                        transition-all text-left group">
                      <div className="relative w-16 h-10 rounded-xl overflow-hidden flex-shrink-0 bg-[hsl(var(--overlay))]">
                        <Image src={getCarImage(car.primary_image, car.id, car.body_style)}
                          alt={car.name} fill sizes="64px" className="object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] text-[hsl(var(--ink-3))] font-semibold uppercase tracking-wider">
                          {car.brand_name} · {car.year}
                        </p>
                        <p className="text-sm font-bold text-[hsl(var(--ink))] truncate">{car.name}</p>
                      </div>
                      <span className="text-xs font-semibold text-[hsl(var(--ink-3))] group-hover:text-[hsl(var(--accent))] transition-colors flex-shrink-0">
                        Add →
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default function ComparePage() {
  const { list, add, remove, clear } = useCompare();
  const { format } = useCurrency();
  const [pickerOpen, setPickerOpen] = useState(false);

  const bestHP    = getBestIdx(list, 'horsepower');
  const bestPrice = getBestIdx(list, 'price_usd_min', false);
  const bestAccel = getBestIdx(list, 'acceleration_0_100', false);

  const colLayout   = list.length === 2 ? 'grid-cols-2' : 'grid-cols-3';
  const tableLayout = list.length === 2 ? 'grid-cols-[160px_1fr_1fr]' : 'grid-cols-[160px_1fr_1fr_1fr]';

  return (
    <div className="min-h-screen pt-[60px] pb-20">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-10">

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-[hsl(var(--ink-3))]
            hover:text-[hsl(var(--ink))] transition-colors group mb-6">
            <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
            Back to listings
          </Link>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <div className="w-10 h-10 rounded-xl bg-[hsl(var(--accent)/0.1)] flex items-center justify-center">
                  <GitCompare size={18} className="text-[hsl(var(--accent))]" />
                </div>
                <h1 className="font-display text-[40px] leading-none text-[hsl(var(--ink))]">COMPARE</h1>
              </div>
              <p className="text-[hsl(var(--ink-2))] text-sm ml-[52px]">Side-by-side · up to 3 cars</p>
            </div>
            <div className="flex gap-2">
              {list.length > 0 && (
                <button onClick={clear}
                  className="h-10 px-4 rounded-xl text-sm font-medium border border-[hsl(var(--line))]
                    text-[hsl(var(--ink-2))] hover:text-[hsl(var(--ink))] hover:border-[hsl(var(--line-2))] transition-all">
                  Clear all
                </button>
              )}
              {list.length < 3 && (
                <button onClick={() => setPickerOpen(true)}
                  className="h-10 px-4 rounded-xl text-sm font-semibold btn-primary flex items-center gap-2">
                  <Plus size={15} /> Add Car
                </button>
              )}
            </div>
          </div>
        </motion.div>

        {list.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-36 text-center">
            <div className="w-20 h-20 rounded-3xl bg-[hsl(var(--surface))] border border-[hsl(var(--line))]
              flex items-center justify-center mb-5 shadow-card">
              <GitCompare size={30} className="text-[hsl(var(--ink-3))]" />
            </div>
            <h2 className="font-display text-[32px] text-[hsl(var(--ink))] mb-2">NOTHING TO COMPARE</h2>
            <p className="text-[hsl(var(--ink-2))] text-sm mb-7 max-w-xs leading-relaxed">
              Add cars from the browse page or pick them here.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setPickerOpen(true)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl btn-primary text-sm">
                <Plus size={14} /> Pick a Car
              </button>
              <Link href="/" className="px-5 py-2.5 rounded-xl text-sm font-semibold
                border border-[hsl(var(--line))] text-[hsl(var(--ink-2))] hover:text-[hsl(var(--ink))] transition-all">
                Browse All
              </Link>
            </div>
          </motion.div>
        )}

        {list.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
            {list.length < 3 && (
              <div className="mb-6">
                <button onClick={() => setPickerOpen(true)}
                  className="w-full sm:w-60 h-44 rounded-3xl border-2 border-dashed border-[hsl(var(--line))]
                    flex flex-col items-center justify-center gap-2
                    text-[hsl(var(--ink-3))] hover:border-[hsl(var(--accent))] hover:text-[hsl(var(--accent))]
                    hover:bg-[hsl(var(--accent)/0.03)] transition-all">
                  <Plus size={24} strokeWidth={1.5} />
                  <span className="text-sm font-semibold">Add another car</span>
                  <span className="text-xs opacity-60">{3 - list.length} slot{3 - list.length !== 1 ? 's' : ''} left</span>
                </button>
              </div>
            )}

            <div className="w-full overflow-x-auto">
              <div className="min-w-[560px]">
                <div className={cn('grid gap-4 mb-5', colLayout)}>
                  {list.map((car, i) => (
                    <motion.div key={car.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.07 }}
                      className="bg-[hsl(var(--surface))] rounded-3xl overflow-hidden border border-[hsl(var(--line))] shadow-card relative group">
                      <button onClick={() => remove(car.id)}
                        className="absolute top-2.5 right-2.5 z-10 w-7 h-7 rounded-full bg-black/50 text-white
                          flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500">
                        <X size={13} />
                      </button>
                      <div className="relative bg-[hsl(var(--overlay))]" style={{ aspectRatio: '16/9' }}>
                        <Image src={getCarImage(car.primary_image, car.id, car.body_style)}
                          alt={car.name} fill sizes="(max-width: 768px) 50vw, 33vw" className="object-cover" />
                        <div className="absolute bottom-2 left-2 flex flex-wrap gap-1">
                          {i === bestHP    && <span className="px-2 py-0.5 rounded-full bg-[hsl(var(--accent))] text-white text-[10px] font-bold flex items-center gap-1"><Zap size={9}/>Best HP</span>}
                          {i === bestPrice && <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold">Best Value</span>}
                          {i === bestAccel && <span className="px-2 py-0.5 rounded-full bg-blue-500 text-white text-[10px] font-bold">Fastest</span>}
                        </div>
                      </div>
                      <div className="p-3.5">
                        <p className="text-[10px] font-bold text-[hsl(var(--ink-3))] uppercase tracking-widest mb-0.5">{car.brand_name}</p>
                        <p className="font-display text-[18px] leading-tight text-[hsl(var(--ink))] mb-1">{car.name}</p>
                        <Link href={`/car/${car.slug}`}
                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-[hsl(var(--accent))] hover:underline">
                          View details <ExternalLink size={9} />
                        </Link>
                      </div>
                    </motion.div>
                  ))}
                </div>

                <div className="bg-[hsl(var(--surface))] rounded-3xl border border-[hsl(var(--line))] overflow-hidden shadow-card">
                  {SPEC_ROWS.map((row, ri) => (
                    <div key={row.key} className={cn('grid border-b border-[hsl(var(--line))] last:border-0',
                      tableLayout, ri % 2 === 1 && 'bg-[hsl(var(--overlay)/0.5)]')}>
                      <div className="px-4 py-3.5 flex items-center border-r border-[hsl(var(--line))]">
                        <span className="text-[10px] font-bold text-[hsl(var(--ink-3))] uppercase tracking-widest">{row.label}</span>
                      </div>
                      {list.map((car, ci) => {
                        const raw = car[row.key];
                        const formatted = row.key === 'price_usd_min'
                          ? format(car.price_usd_min)
                          : row.format ? row.format(raw, car, format) : String(raw ?? '—');
                        const isBest =
                          (row.key === 'horsepower'         && ci === bestHP)    ||
                          (row.key === 'price_usd_min'      && ci === bestPrice) ||
                          (row.key === 'acceleration_0_100' && ci === bestAccel);
                        return (
                          <div key={car.id} className={cn('px-4 py-3.5 flex items-center',
                            ci < list.length - 1 && 'border-r border-[hsl(var(--line))]',
                            isBest && 'bg-[hsl(var(--accent)/0.05)]')}>
                            {row.key === 'fuel_type' ? (
                              <span className={cn('px-2.5 py-1 rounded-full text-xs font-semibold',
                                FUEL_COLORS[car.fuel_type]?.bg, FUEL_COLORS[car.fuel_type]?.text)}>
                                {car.fuel_type}
                              </span>
                            ) : (
                              <span className={cn('text-sm', row.highlight ? 'font-bold' : 'font-medium',
                                isBest ? 'text-[hsl(var(--accent))]' : 'text-[hsl(var(--ink))]')}>
                                {formatted}{isBest && <span className="ml-1 text-[9px] opacity-60">✓</span>}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      <CarPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        currentIds={list.map(c => c.id)}
        onPick={add}
      />
    </div>
  );
}
