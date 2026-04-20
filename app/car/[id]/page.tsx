'use client';

import { use, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { motion } from 'framer-motion';
import useSWR from 'swr';
import {
  ArrowLeft, Heart, GitCompare, Zap, Gauge, Shield,
  Users, Activity, Clock, Star, ChevronRight, ExternalLink
} from 'lucide-react';
import type { Car, CarListItem } from '@/types';
import { cn, getCarImage, FUEL_COLORS, FUEL_ICONS, formatAcceleration, formatSpeed, formatHP } from '@/lib/utils';
import { useCurrency } from '@/lib/currency';
import { useCompare } from '@/components/CompareContext';
import { toggleFavorite, isFavorite } from '@/lib/favorites';
import { toast } from '@/components/Toaster';
import CarCard, { CarCardSkeleton } from '@/components/CarCard';
import { useEffect } from 'react';

const fetcher = (url: string) => fetch(url).then(r => { if (!r.ok) throw new Error('not found'); return r.json(); });

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function CarDetailPage({ params }: PageProps) {
  // ✅ CORRECT: use() unwraps the Promise<params> in Next.js App Router
  const { id } = use(params);

  const { data: car, isLoading, error } = useSWR<Car>(`/api/cars/${id}`, fetcher);
  const [activeImg, setActiveImg] = useState(0);
  const [fav, setFav] = useState(false);
  const { format } = useCurrency();
  const { add, remove, has } = useCompare();

  useEffect(() => {
    if (car) isFavorite(car.id).then(setFav);
  }, [car?.id]);

  if (error) notFound();

  const inCompare = car ? has(car.id) : false;

  const handleFav = async () => {
    if (!car) return;
    const asListItem: CarListItem = {
      id: car.id,
      slug: car.slug,
      name: car.name,
      brand_name: car.brand?.name ?? '',
      brand_slug: car.brand?.slug ?? '',
      year: car.year,
      body_style: car.body_style,
      fuel_type: car.spec?.fuel_type ?? 'Petrol',
      horsepower: car.spec?.horsepower ?? 0,
      price_usd_min: car.price?.price_usd_min ?? 0,
      price_usd_max: car.price?.price_usd_max ?? 0,
      primary_image: car.primary_image ?? null,
      rating: car.rating ?? null,
      acceleration_0_100: car.spec?.acceleration_0_100 ?? null,
    };
    const next = await toggleFavorite(asListItem);
    setFav(next);
    toast(next ? `${car.name} saved` : `${car.name} removed`, next ? 'success' : 'info');
  };

  const handleCompare = () => {
    if (!car) return;
    const asListItem: CarListItem = {
      id: car.id, slug: car.slug, name: car.name,
      brand_name: car.brand?.name ?? '', brand_slug: car.brand?.slug ?? '',
      year: car.year, body_style: car.body_style,
      fuel_type: car.spec?.fuel_type ?? 'Petrol',
      horsepower: car.spec?.horsepower ?? 0,
      price_usd_min: car.price?.price_usd_min ?? 0,
      price_usd_max: car.price?.price_usd_max ?? 0,
      primary_image: car.primary_image ?? null,
      rating: car.rating ?? null,
      acceleration_0_100: car.spec?.acceleration_0_100 ?? null,
    };
    if (inCompare) { remove(car.id); toast('Removed from compare', 'info'); }
    else { add(asListItem); toast(`${car.name} added to compare`, 'success'); }
  };

  if (isLoading || !car) {
    return (
      <div className="min-h-screen pt-[60px]">
        {/* Hero skeleton */}
        <div className="skeleton w-full" style={{ height: 'clamp(280px, 50vw, 580px)' }} />
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            {[...Array(3)].map((_, i) => <div key={i} className="h-32 skeleton rounded-3xl" />)}
          </div>
          <div className="h-80 skeleton rounded-3xl" />
        </div>
      </div>
    );
  }

  const images = car.images ?? [];
  const primarySrc = getCarImage(car.primary_image, car.id, car.body_style);
  const displaySrc = images[activeImg]?.url ?? primarySrc;
  const fuelStyle = FUEL_COLORS[car.spec?.fuel_type ?? 'Petrol'] ?? FUEL_COLORS.Petrol;

  const specs = [
    { icon: Zap,      label: 'Horsepower',    value: formatHP(car.spec?.horsepower ?? 0),             highlight: true },
    { icon: Activity, label: '0–100 km/h',    value: formatAcceleration(car.spec?.acceleration_0_100), highlight: true },
    { icon: Gauge,    label: 'Top Speed',      value: formatSpeed(car.spec?.top_speed_kmh) },
    { icon: Clock,    label: 'Torque',         value: car.spec?.torque_nm ? `${car.spec.torque_nm} Nm` : '—' },
    { icon: Shield,   label: 'Drive Type',     value: car.spec?.drive_type ?? '—' },
    { icon: Clock,    label: 'Transmission',   value: car.spec?.transmission ?? '—' },
    { icon: Users,    label: 'Seating',        value: car.spec?.seating_capacity ? `${car.spec.seating_capacity} seats` : '—' },
    { icon: Gauge,    label: 'Fuel / Range',   value: car.spec?.fuel_economy ?? (car.spec?.range_km ? `${car.spec.range_km} km` : '—') },
    { icon: Activity, label: 'Engine',         value: car.spec?.engine_desc ?? '—' },
    { icon: Star,     label: 'Rating',         value: car.rating ? `${car.rating.toFixed(1)} / 5.0` : '—' },
  ];

  return (
    <div className="min-h-screen pt-[60px] pb-20">
      {/* ── Hero image ──────────────────────────────────────────────────────── */}
      <div className="relative w-full bg-[hsl(var(--overlay))]" style={{ height: 'clamp(260px, 48vw, 560px)' }}>
        <Image
          src={displaySrc}
          alt={car.name}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[hsl(var(--canvas))] via-[hsl(var(--canvas)/0.1)] to-transparent" />

        {/* Image thumbnails */}
        {images.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {images.slice(0, 6).map((img, i) => (
              <button key={i} onClick={() => setActiveImg(i)}
                className={cn(
                  'w-12 h-8 rounded-lg overflow-hidden border-2 transition-all',
                  i === activeImg ? 'border-[hsl(var(--accent))]' : 'border-transparent opacity-60 hover:opacity-100'
                )}
              >
                <div className="relative w-full h-full">
                  <Image src={img.url} alt="" fill sizes="48px" className="object-cover" />
                </div>
              </button>
            ))}
          </div>
        )}

        {/* Fuel badge */}
        <div className="absolute top-5 left-5 flex items-center gap-2">
          <span className={cn('px-3 py-1.5 rounded-full text-xs font-bold backdrop-blur-sm', fuelStyle.bg, fuelStyle.text)}>
            {FUEL_ICONS[car.spec?.fuel_type ?? 'Petrol']} {car.spec?.fuel_type}
          </span>
          <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-black/40 backdrop-blur-sm text-white">
            {car.year}
          </span>
        </div>

        {/* Back button */}
        <Link href="/" className="absolute top-5 right-5 flex items-center gap-1.5 px-3.5 py-2 rounded-xl
          bg-black/40 backdrop-blur-sm text-white text-sm font-medium hover:bg-black/60 transition-colors group">
          <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
          Back
        </Link>
      </div>

      {/* ── Content ─────────────────────────────────────────────────────────── */}
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 -mt-8 relative">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left: main info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="bg-[hsl(var(--surface))] rounded-3xl border border-[hsl(var(--line))] shadow-card p-6 lg:p-8"
            >
              <p className="text-xs font-bold text-[hsl(var(--ink-3))] uppercase tracking-widest mb-1">{car.brand?.name}</p>
              <h1 className="font-display text-[40px] sm:text-[56px] leading-none text-[hsl(var(--ink))] mb-4">
                {car.name.toUpperCase()}
              </h1>
              {car.description && (
                <p className="text-[hsl(var(--ink-2))] leading-relaxed text-sm max-w-2xl">{car.description}</p>
              )}
            </motion.div>

            {/* Specs grid */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="bg-[hsl(var(--surface))] rounded-3xl border border-[hsl(var(--line))] shadow-card p-6"
            >
              <h2 className="font-display text-[22px] text-[hsl(var(--ink))] mb-5">SPECIFICATIONS</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {specs.map(({ icon: Icon, label, value, highlight }, i) => (
                  <motion.div key={label}
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 + i * 0.03 }}
                    className={cn(
                      'p-3.5 rounded-2xl flex items-start gap-3',
                      highlight
                        ? 'bg-[hsl(var(--accent)/0.06)] border border-[hsl(var(--accent)/0.15)]'
                        : 'bg-[hsl(var(--overlay))]'
                    )}
                  >
                    <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0',
                      highlight ? 'bg-[hsl(var(--accent)/0.15)]' : 'bg-[hsl(var(--line))]')}>
                      <Icon size={13} className={highlight ? 'text-[hsl(var(--accent))]' : 'text-[hsl(var(--ink-3))]'} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-[hsl(var(--ink-3))] uppercase tracking-wider font-semibold mb-0.5">{label}</p>
                      <p className={cn('text-sm font-bold truncate', highlight ? 'text-[hsl(var(--accent))]' : 'text-[hsl(var(--ink))]')}>
                        {value}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            {/* Features */}
            {car.features && car.features.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="bg-[hsl(var(--surface))] rounded-3xl border border-[hsl(var(--line))] shadow-card p-6"
              >
                <h2 className="font-display text-[22px] text-[hsl(var(--ink))] mb-4">KEY FEATURES</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {car.features.map((f, i) => (
                    <div key={i} className="flex items-center gap-2.5 py-2.5 px-3.5 rounded-xl bg-[hsl(var(--overlay))]">
                      <div className="w-1.5 h-1.5 rounded-full bg-[hsl(var(--accent))] flex-shrink-0" />
                      <span className="text-sm text-[hsl(var(--ink-2))]">{f}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Right: pricing + actions */}
          <div>
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
              className="bg-[hsl(var(--surface))] rounded-3xl border border-[hsl(var(--line))] shadow-card-md p-6 sticky top-24"
            >
              {/* Price */}
              <div className="mb-5 pb-5 border-b border-[hsl(var(--line))]">
                <p className="text-[10px] text-[hsl(var(--ink-3))] uppercase tracking-widest mb-1.5">Price Range</p>
                <p className="font-display text-[36px] leading-none text-[hsl(var(--ink))]">
                  {format(car.price?.price_usd_min ?? 0)}
                </p>
                <p className="text-xs text-[hsl(var(--ink-3))] mt-1">
                  up to {format(car.price?.price_usd_max ?? 0)} · MSRP
                </p>
              </div>

              {/* Rating */}
              {car.rating && (
                <div className="flex items-center gap-2 mb-5">
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(n => (
                      <Star key={n} size={14} className={cn(n <= Math.round(car.rating!) ? 'text-amber-400 fill-amber-400' : 'text-[hsl(var(--line))]')} />
                    ))}
                  </div>
                  <span className="text-sm font-semibold text-[hsl(var(--ink))]">{car.rating.toFixed(1)}</span>
                  <span className="text-xs text-[hsl(var(--ink-3))]">/ 5.0</span>
                </div>
              )}

              {/* Action buttons */}
              <div className="space-y-2.5">
                <button onClick={handleFav}
                  className={cn(
                    'w-full flex items-center justify-center gap-2 h-11 rounded-2xl text-sm font-semibold transition-all',
                    fav
                      ? 'bg-red-500 text-white'
                      : 'bg-[hsl(var(--overlay))] text-[hsl(var(--ink-2))] border border-[hsl(var(--line))] hover:border-red-300 hover:text-red-500'
                  )}
                >
                  <Heart size={16} className={fav ? 'fill-white' : ''} />
                  {fav ? 'Saved' : 'Save Car'}
                </button>

                <button onClick={handleCompare}
                  className={cn(
                    'w-full flex items-center justify-center gap-2 h-11 rounded-2xl text-sm font-semibold transition-all',
                    inCompare
                      ? 'bg-[hsl(var(--accent)/0.1)] text-[hsl(var(--accent))] border border-[hsl(var(--accent)/0.3)]'
                      : 'bg-[hsl(var(--overlay))] text-[hsl(var(--ink-2))] border border-[hsl(var(--line))] hover:border-[hsl(var(--line-2))]'
                  )}
                >
                  <GitCompare size={16} />
                  {inCompare ? 'In Comparison' : 'Add to Compare'}
                </button>

                <Link href="/compare"
                  className="w-full flex items-center justify-center gap-2 h-11 rounded-2xl text-sm font-semibold btn-primary"
                >
                  Compare Now <ChevronRight size={15} />
                </Link>
              </div>

              {/* Quick stats */}
              <div className="mt-5 pt-5 border-t border-[hsl(var(--line))] grid grid-cols-2 gap-3">
                {[
                  { label: 'Power', value: `${car.spec?.horsepower ?? '—'} hp` },
                  { label: '0-100', value: formatAcceleration(car.spec?.acceleration_0_100) },
                  { label: 'Drive', value: car.spec?.drive_type ?? '—' },
                  { label: 'Seats', value: String(car.spec?.seating_capacity ?? '—') },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-[hsl(var(--overlay))] rounded-xl p-3 text-center">
                    <p className="text-[10px] text-[hsl(var(--ink-3))] uppercase tracking-wider mb-1">{label}</p>
                    <p className="font-display text-[18px] leading-none text-[hsl(var(--ink))]">{value}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
