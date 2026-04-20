'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { useState, useCallback } from 'react';
import { Heart, GitCompare, Zap, Star } from 'lucide-react';
import type { CarListItem } from '@/types';
import { cn, getCarImage, FUEL_COLORS, FUEL_ICONS, formatAcceleration } from '@/lib/utils';
import { useCurrency } from '@/lib/currency';
import { useCompare } from './CompareContext';
import { toggleFavorite, isFavorite } from '@/lib/favorites';
import { toast } from './Toaster';
import { useEffect } from 'react';

interface CarCardProps {
  car: CarListItem;
  index?: number;
  priority?: boolean;
}

export default function CarCard({ car, index = 0, priority = false }: CarCardProps) {
  const [imgLoaded, setImgLoaded] = useState(false);
  const [fav, setFav] = useState(false);
  const { format } = useCurrency();
  const { add, remove, has } = useCompare();
  const inCompare = has(car.id);
  const fuelStyle = FUEL_COLORS[car.fuel_type] ?? FUEL_COLORS.Petrol;

  const imgSrc = getCarImage(car.primary_image, car.id, car.body_style);

  useEffect(() => { isFavorite(car.id).then(setFav); }, [car.id]);

  const handleFav = useCallback(async (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    const next = await toggleFavorite(car);
    setFav(next);
    toast(next ? `${car.name} saved` : `${car.name} removed`, next ? 'success' : 'info');
  }, [car]);

  const handleCompare = useCallback((e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    if (inCompare) { remove(car.id); toast(`${car.name} removed from compare`, 'info'); }
    else { add(car); toast(`${car.name} added to compare`, 'success'); }
  }, [car, inCompare, add, remove]);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3), ease: [0.16, 1, 0.3, 1] }}
      className="car-card-hover group"
    >
      <Link href={`/car/${car.slug}`} className="block">
        <div className="bg-[hsl(var(--surface))] rounded-3xl overflow-hidden
          border border-[hsl(var(--line))] shadow-card hover:shadow-card-md transition-shadow duration-300">

          {/* ── Image ── */}
          <div className="relative overflow-hidden bg-[hsl(var(--overlay))]" style={{ aspectRatio: '16/10' }}>
            {/* Skeleton */}
            {!imgLoaded && <div className="absolute inset-0 skeleton rounded-none" />}

            <Image
              src={imgSrc}
              alt={`${car.brand_name} ${car.name}`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className={cn('object-cover img-zoom transition-opacity duration-500', imgLoaded ? 'opacity-100' : 'opacity-0')}
              onLoad={() => setImgLoaded(true)}
              priority={priority}
              loading={priority ? 'eager' : 'lazy'}
            />

            {/* Top gradient */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

            {/* Fuel badge — always visible */}
            <div className="absolute top-3 left-3">
              <span className={cn(
                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold backdrop-blur-sm',
                fuelStyle.bg, fuelStyle.text
              )}>
                <span>{FUEL_ICONS[car.fuel_type]}</span>
                {car.fuel_type}
              </span>
            </div>

            {/* Rating */}
            {car.rating && (
              <div className="absolute top-3 right-3 flex items-center gap-1
                bg-black/50 backdrop-blur-sm rounded-full px-2 py-1">
                <Star size={10} className="text-amber-400 fill-amber-400" />
                <span className="text-white text-[11px] font-bold">{car.rating.toFixed(1)}</span>
              </div>
            )}

            {/* Action buttons — appear on hover */}
            <div className="absolute bottom-3 right-3 flex gap-2
              opacity-0 group-hover:opacity-100 transition-opacity duration-200">
              <motion.button
                onClick={handleCompare}
                whileTap={{ scale: 0.88 }}
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition-all',
                  inCompare
                    ? 'bg-[hsl(var(--accent))] text-white'
                    : 'bg-black/50 text-white hover:bg-[hsl(var(--accent))]'
                )}
              >
                <GitCompare size={14} />
              </motion.button>
              <motion.button
                onClick={handleFav}
                whileTap={{ scale: 0.88 }}
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm transition-all',
                  fav
                    ? 'bg-red-500 text-white'
                    : 'bg-black/50 text-white hover:bg-red-500'
                )}
              >
                <Heart size={14} className={fav ? 'fill-white' : ''} />
              </motion.button>
            </div>
          </div>

          {/* ── Card Body ── */}
          <div className="p-4">
            {/* Brand + Year */}
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-semibold text-[hsl(var(--ink-3))] uppercase tracking-widest">
                {car.brand_name}
              </span>
              <span className="text-[11px] text-[hsl(var(--ink-3))] font-mono">{car.year}</span>
            </div>

            {/* Name */}
            <h3 className="font-display text-[20px] leading-tight text-[hsl(var(--ink))] mb-3 line-clamp-1">
              {car.name}
            </h3>

            {/* Quick specs */}
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-1.5 text-xs text-[hsl(var(--ink-2))]">
                <Zap size={11} className="text-[hsl(var(--accent))]" />
                <span className="font-semibold text-[hsl(var(--ink))]">{car.horsepower}</span>
                <span>hp</span>
              </div>
              {car.acceleration_0_100 && (
                <>
                  <div className="w-px h-3 bg-[hsl(var(--line))]" />
                  <div className="text-xs text-[hsl(var(--ink-2))]">
                    <span className="font-semibold text-[hsl(var(--ink))]">{formatAcceleration(car.acceleration_0_100)}</span>
                    {' '}0–100
                  </div>
                </>
              )}
              <div className="w-px h-3 bg-[hsl(var(--line))]" />
              <div className="text-xs text-[hsl(var(--ink-2))]">{car.body_style}</div>
            </div>

            {/* Price */}
            <div className="flex items-end justify-between">
              <div>
                <p className="text-[10px] text-[hsl(var(--ink-3))] mb-0.5 uppercase tracking-wider">Starting from</p>
                <p className="font-display text-[22px] leading-none text-[hsl(var(--ink))]">
                  {format(car.price_usd_min)}
                </p>
              </div>
              <span className="text-xs text-[hsl(var(--accent))] font-semibold
                group-hover:translate-x-0.5 transition-transform duration-200">
                View →
              </span>
            </div>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
export function CarCardSkeleton() {
  return (
    <div className="bg-[hsl(var(--surface))] rounded-3xl overflow-hidden border border-[hsl(var(--line))]">
      <div className="skeleton rounded-none" style={{ aspectRatio: '16/10' }} />
      <div className="p-4 space-y-3">
        <div className="flex justify-between">
          <div className="h-2.5 skeleton w-16 rounded-full" />
          <div className="h-2.5 skeleton w-8 rounded-full" />
        </div>
        <div className="h-5 skeleton w-36 rounded-lg" />
        <div className="flex gap-3">
          <div className="h-3 skeleton w-14 rounded-full" />
          <div className="h-3 skeleton w-16 rounded-full" />
          <div className="h-3 skeleton w-12 rounded-full" />
        </div>
        <div className="h-6 skeleton w-28 rounded-lg" />
      </div>
    </div>
  );
}
