'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Search, X, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn, getCarImage } from '@/lib/utils';
import type { CarListItem } from '@/types';

interface SearchBarProps {
  onClose?: () => void;
  autoFocus?: boolean;
  className?: string;
}

export default function SearchBar({ onClose, autoFocus, className }: SearchBarProps) {
  const [q, setQ] = useState('');
  const [results, setResults] = useState<CarListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => { if (autoFocus) inputRef.current?.focus(); }, [autoFocus]);

  const search = useCallback(async (query: string) => {
    if (query.trim().length < 2) { setResults([]); setOpen(false); return; }
    setLoading(true);
    try {
      const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setResults(data);
      setOpen(true);
    } catch { setResults([]); }
    finally { setLoading(false); }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQ(val);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => search(val), 280);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    router.push(`/?q=${encodeURIComponent(q.trim())}`);
    setOpen(false);
    onClose?.();
  };

  const pick = (car: CarListItem) => {
    router.push(`/car/${car.slug}`);
    setOpen(false);
    setQ('');
    onClose?.();
  };

  return (
    <div className={cn('relative', className)}>
      <form onSubmit={handleSubmit} className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[hsl(var(--ink-3))] pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={q}
          onChange={handleChange}
          onFocus={() => q.length >= 2 && setOpen(true)}
          placeholder="Search brand, model, fuel type…"
          className="w-full h-11 pl-9 pr-10 text-sm input-base"
          autoComplete="off"
        />
        {q && (
          <button type="button" onClick={() => { setQ(''); setResults([]); setOpen(false); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--ink-3))]
              hover:text-[hsl(var(--ink))] transition-colors"
          >
            <X size={15} />
          </button>
        )}
      </form>

      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.15 }}
            className="absolute left-0 right-0 top-full mt-2 z-50
              bg-[hsl(var(--surface))] border border-[hsl(var(--line))]
              rounded-2xl shadow-card-lg overflow-hidden max-h-[380px] overflow-y-auto"
          >
            {results.map((car, i) => (
              <button key={car.id} onClick={() => pick(car)}
                className="w-full flex items-center gap-3 px-3.5 py-3 hover:bg-[hsl(var(--overlay))]
                  transition-colors text-left group border-b border-[hsl(var(--line))] last:border-0"
              >
                <div className="relative w-14 h-9 rounded-lg overflow-hidden flex-shrink-0 bg-[hsl(var(--overlay))]">
                  <Image
                    src={getCarImage(car.primary_image, car.id, car.body_style)}
                    alt={car.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-[hsl(var(--ink-3))] font-medium">{car.brand_name} · {car.year}</p>
                  <p className="text-sm font-semibold text-[hsl(var(--ink))] truncate">{car.name}</p>
                </div>
                <ArrowRight size={14} className="text-[hsl(var(--ink-3))] group-hover:text-[hsl(var(--accent))]
                  group-hover:translate-x-0.5 transition-all flex-shrink-0" />
              </button>
            ))}

            <button
              onClick={handleSubmit as unknown as React.MouseEventHandler}
              className="w-full flex items-center justify-center gap-2 px-3.5 py-3
                text-xs font-semibold text-[hsl(var(--accent))] hover:bg-[hsl(var(--overlay))] transition-colors"
            >
              <Search size={12} />
              See all results for &ldquo;{q}&rdquo;
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
