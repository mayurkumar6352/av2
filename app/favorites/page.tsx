'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Trash2, ExternalLink, Car, GitCompare } from 'lucide-react';
import type { CarListItem } from '@/types';
import { getFavorites, removeFavorite } from '@/lib/favorites';
import { cn, getCarImage, FUEL_COLORS, formatAcceleration } from '@/lib/utils';
import { useCurrency } from '@/lib/currency';
import { useCompare } from '@/components/CompareContext';
import { toast } from '@/components/Toaster';
import { CarCardSkeleton } from '@/components/CarCard';

export default function FavoritesPage() {
  const [favs, setFavs] = useState<CarListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { format } = useCurrency();
  const { add, remove: removeCompare, has } = useCompare();

  useEffect(() => {
    getFavorites().then(data => { setFavs(data); setLoading(false); });
  }, []);

  const handleRemove = async (car: CarListItem) => {
    await removeFavorite(car.id);
    setFavs(prev => prev.filter(c => c.id !== car.id));
    toast(`${car.name} removed`, 'info');
  };

  const handleCompare = (car: CarListItem) => {
    if (has(car.id)) { removeCompare(car.id); toast('Removed from compare', 'info'); }
    else { add(car); toast(`${car.name} added to compare`, 'success'); }
  };

  return (
    <div className="min-h-screen pt-[60px] pb-20">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-10">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-900/20 flex items-center justify-center">
                <Heart size={18} className="text-red-500 fill-red-500" />
              </div>
              <div>
                <h1 className="font-display text-[40px] leading-none text-[hsl(var(--ink))]">SAVED CARS</h1>
                <p className="text-[hsl(var(--ink-3))] text-sm mt-0.5">
                  {loading ? '…' : `${favs.length} car${favs.length !== 1 ? 's' : ''}`} · stored offline
                </p>
              </div>
            </div>
            {favs.length > 0 && (
              <Link href="/compare"
                className="flex items-center gap-2 h-10 px-4 rounded-xl text-sm font-semibold border border-[hsl(var(--line))]
                  text-[hsl(var(--ink-2))] hover:text-[hsl(var(--ink))] hover:border-[hsl(var(--line-2))] transition-all"
              >
                <GitCompare size={15} /> Compare saved
              </Link>
            )}
          </div>
        </motion.div>

        {/* Offline badge */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="flex items-center gap-2.5 mb-6 px-4 py-2.5 rounded-2xl bg-[hsl(var(--surface))]
            border border-[hsl(var(--line))] w-fit"
        >
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <p className="text-xs text-[hsl(var(--ink-2))]">
            Saved locally with IndexedDB — available offline
          </p>
        </motion.div>

        {/* Skeletons */}
        {loading && (
          <div className="cars-grid">
            {[...Array(8)].map((_, i) => <CarCardSkeleton key={i} />)}
          </div>
        )}

        {/* Empty state */}
        {!loading && favs.length === 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-32 text-center"
          >
            <div className="w-20 h-20 rounded-3xl bg-[hsl(var(--surface))] border border-[hsl(var(--line))]
              flex items-center justify-center mb-5 shadow-card">
              <Heart size={30} className="text-[hsl(var(--ink-3))]" />
            </div>
            <h2 className="font-display text-[32px] text-[hsl(var(--ink))] mb-2">NO SAVED CARS</h2>
            <p className="text-[hsl(var(--ink-2))] text-sm mb-6 max-w-xs">
              Tap the heart on any car card to save it for offline viewing.
            </p>
            <Link href="/"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl btn-primary text-sm"
            >
              <Car size={14} /> Browse Cars
            </Link>
          </motion.div>
        )}

        {/* Grid */}
        {!loading && favs.length > 0 && (
          <div className="cars-grid">
            <AnimatePresence>
              {favs.map((car, i) => {
                const fuelStyle = FUEL_COLORS[car.fuel_type] ?? FUEL_COLORS.Petrol;
                return (
                  <motion.article
                    key={car.id}
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }} transition={{ delay: i * 0.05 }}
                    layout
                    className="car-card-hover group"
                  >
                    <div className="bg-[hsl(var(--surface))] rounded-3xl overflow-hidden border border-[hsl(var(--line))] shadow-card hover:shadow-card-md transition-shadow">
                      {/* Image */}
                      <div className="relative overflow-hidden bg-[hsl(var(--overlay))]" style={{ aspectRatio: '16/10' }}>
                        <Image
                          src={getCarImage(car.primary_image, car.id, car.body_style)}
                          alt={car.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover img-zoom"
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <div className="absolute top-3 left-3">
                          <span className={cn('px-2.5 py-1 rounded-full text-[11px] font-semibold', fuelStyle.bg, fuelStyle.text)}>
                            {car.fuel_type}
                          </span>
                        </div>
                        {/* Hover actions */}
                        <div className="absolute top-3 right-3 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleCompare(car)}
                            className={cn('w-7 h-7 rounded-full flex items-center justify-center backdrop-blur-sm text-white transition-all',
                              has(car.id) ? 'bg-[hsl(var(--accent))]' : 'bg-black/50 hover:bg-[hsl(var(--accent))]'
                            )}
                          >
                            <GitCompare size={13} />
                          </button>
                          <button onClick={() => handleRemove(car)}
                            className="w-7 h-7 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-red-500 transition-all backdrop-blur-sm"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>

                      {/* Body */}
                      <div className="p-4">
                        <p className="text-[10px] font-bold text-[hsl(var(--ink-3))] uppercase tracking-widest mb-0.5">{car.brand_name}</p>
                        <h3 className="font-display text-[20px] leading-tight text-[hsl(var(--ink))] mb-2">{car.name}</h3>
                        <div className="flex items-center gap-3 text-xs text-[hsl(var(--ink-2))] mb-3">
                          <span className="font-semibold text-[hsl(var(--ink))]">{car.horsepower} hp</span>
                          <span className="w-px h-3 bg-[hsl(var(--line))]" />
                          <span>{formatAcceleration(car.acceleration_0_100)}</span>
                          <span className="w-px h-3 bg-[hsl(var(--line))]" />
                          <span>{car.year}</span>
                        </div>
                        <p className="font-display text-[22px] leading-none text-[hsl(var(--ink))] mb-4">
                          {format(car.price_usd_min)}
                        </p>
                        <div className="flex gap-2">
                          <Link href={`/car/${car.slug}`}
                            className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-xl btn-primary text-xs"
                          >
                            <ExternalLink size={12} /> View
                          </Link>
                          <button onClick={() => handleRemove(car)}
                            className="h-9 px-3 rounded-xl border border-[hsl(var(--line))] text-xs text-[hsl(var(--ink-3))]
                              hover:border-red-300 hover:text-red-500 transition-all flex items-center gap-1.5"
                          >
                            <Trash2 size={12} /> Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
