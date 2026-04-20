import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { FuelType, BodyStyle } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Image helpers ────────────────────────────────────────────────────────────

/**
 * Returns the correct placeholder image URL for a car.
 * Uses deterministic Unsplash editorial car images by body style.
 * No random images — each body style maps to curated, real car photography.
 */
export const BODY_STYLE_IMAGES: Record<BodyStyle, string[]> = {
  Sedan: [
    'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=800&q=80',
    'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&q=80',
    'https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&q=80',
  ],
  SUV: [
    'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=800&q=80',
    'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=800&q=80',
    'https://images.unsplash.com/photo-1568844293986-8d0400bd4745?w=800&q=80',
  ],
  Coupe: [
    'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&q=80',
    'https://images.unsplash.com/photo-1603584173870-7f23fdae1b7a?w=800&q=80',
    'https://images.unsplash.com/photo-1617531653332-bd46c16f4d68?w=800&q=80',
  ],
  Hatchback: [
    'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?w=800&q=80',
    'https://images.unsplash.com/photo-1609521263047-f8f205293f24?w=800&q=80',
  ],
  Truck: [
    'https://images.unsplash.com/photo-1609893955303-8e8a0e04fe7b?w=800&q=80',
    'https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?w=800&q=80',
  ],
  Convertible: [
    'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&q=80',
    'https://images.unsplash.com/photo-1525609004556-c46c7d6cf023?w=800&q=80',
  ],
  Wagon: [
    'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?w=800&q=80',
  ],
  Van: [
    'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&q=80',
  ],
  Crossover: [
    'https://images.unsplash.com/photo-1633113093730-47449de0f0c7?w=800&q=80',
    'https://images.unsplash.com/photo-1571607388263-1044f9ea01dd?w=800&q=80',
  ],
  Minivan: [
    'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&q=80',
  ],
  Sports: [
    'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?w=800&q=80',
    'https://images.unsplash.com/photo-1584345604476-8ec5f452d1f2?w=800&q=80',
  ],
};

/**
 * Get a deterministic placeholder image based on car ID + body style.
 * Same car always gets the same image — no randomness.
 */
export function getCarPlaceholderImage(id: number | string, bodyStyle: BodyStyle): string {
  const imgs = BODY_STYLE_IMAGES[bodyStyle] ?? BODY_STYLE_IMAGES.Sedan;
  const idx = Number(id) % imgs.length;
  return imgs[Math.abs(idx)];
}

export function getCarImage(
  primaryImage: string | null | undefined,
  id: number | string,
  bodyStyle: BodyStyle
): string {
  if (primaryImage && primaryImage.startsWith('http')) return primaryImage;
  return getCarPlaceholderImage(id, bodyStyle);
}

// ─── Fuel type styling ────────────────────────────────────────────────────────

export const FUEL_COLORS: Record<FuelType, { bg: string; text: string; dot: string }> = {
  Electric:  { bg: 'bg-emerald-50 dark:bg-emerald-950/40', text: 'text-emerald-700 dark:text-emerald-400', dot: 'bg-emerald-500' },
  Hybrid:    { bg: 'bg-teal-50 dark:bg-teal-950/40',       text: 'text-teal-700 dark:text-teal-400',       dot: 'bg-teal-500' },
  Petrol:    { bg: 'bg-orange-50 dark:bg-orange-950/40',   text: 'text-orange-700 dark:text-orange-400',   dot: 'bg-orange-500' },
  Diesel:    { bg: 'bg-blue-50 dark:bg-blue-950/40',       text: 'text-blue-700 dark:text-blue-400',       dot: 'bg-blue-500' },
  CNG:       { bg: 'bg-green-50 dark:bg-green-950/40',     text: 'text-green-700 dark:text-green-400',     dot: 'bg-green-500' },
  LPG:       { bg: 'bg-yellow-50 dark:bg-yellow-950/40',   text: 'text-yellow-700 dark:text-yellow-400',   dot: 'bg-yellow-500' },
  Hydrogen:  { bg: 'bg-sky-50 dark:bg-sky-950/40',         text: 'text-sky-700 dark:text-sky-400',         dot: 'bg-sky-500' },
};

export const FUEL_ICONS: Record<FuelType, string> = {
  Electric: '⚡',
  Hybrid:   '🌿',
  Petrol:   '⛽',
  Diesel:   '🔩',
  CNG:      '💨',
  LPG:      '🔥',
  Hydrogen: '💧',
};

// ─── Number formatting ────────────────────────────────────────────────────────

export function formatNumber(n: number, decimals = 0): string {
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatHP(hp: number): string {
  return `${formatNumber(hp)} hp`;
}

export function formatAcceleration(secs: number | null | undefined): string {
  if (!secs) return '—';
  return `${secs.toFixed(1)}s`;
}

export function formatSpeed(kmh: number | null | undefined): string {
  if (!kmh) return '—';
  return `${kmh} km/h`;
}

// ─── Slug helpers ─────────────────────────────────────────────────────────────

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
