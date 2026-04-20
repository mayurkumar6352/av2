// ─── Core Types ───────────────────────────────────────────────────────────────

export type FuelType = 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid' | 'CNG' | 'LPG' | 'Hydrogen';
export type DriveType = 'FWD' | 'RWD' | 'AWD' | '4WD' | '4x4';
export type BodyStyle = 'Sedan' | 'SUV' | 'Coupe' | 'Hatchback' | 'Truck' | 'Convertible' | 'Wagon' | 'Van' | 'Crossover' | 'Minivan' | 'Sports';
export type TransmissionType = 'Manual' | 'Automatic' | 'CVT' | 'DCT' | 'Semi-Auto';
export type Currency = 'USD' | 'INR' | 'EUR' | 'GBP' | 'JPY' | 'AED';

// ─── Database Row Types (mirrors Supabase schema) ─────────────────────────────

export interface Brand {
  id: number;
  name: string;
  slug: string;
  country: string;
  logo_url: string | null;
  founded_year: number | null;
}

export interface CarImage {
  id: number;
  car_id: number;
  url: string;
  alt: string;
  is_primary: boolean;
  angle: 'exterior_front' | 'exterior_side' | 'exterior_rear' | 'interior_front' | 'interior_rear' | 'detail';
  sort_order: number;
}

export interface CarSpec {
  car_id: number;
  horsepower: number;
  torque_nm: number;
  engine_cc: number | null;
  engine_desc: string;
  fuel_type: FuelType;
  transmission: TransmissionType;
  drive_type: DriveType;
  acceleration_0_100: number | null;  // seconds
  top_speed_kmh: number | null;
  fuel_economy: string | null;        // "15 kmpl" or "300km range"
  battery_kwh: number | null;         // for EVs
  range_km: number | null;            // for EVs/Hybrids
  seating_capacity: number;
  cargo_liters: number | null;
  curb_weight_kg: number | null;
  towing_capacity_kg: number | null;
}

export interface CarPrice {
  car_id: number;
  price_usd_min: number;
  price_usd_max: number;
  market: string;   // 'US', 'IN', 'EU', 'UK', etc.
}

export interface Car {
  id: number;
  brand_id: number;
  slug: string;
  name: string;
  model: string;
  variant: string | null;
  year: number;
  body_style: BodyStyle;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  // Joined fields
  brand?: Brand;
  primary_image?: string;
  images?: CarImage[];
  spec?: CarSpec;
  price?: CarPrice;
  features?: string[];
  description?: string | null;
  rating?: number;
}

// ─── API Response Types ────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

export interface CarListItem {
  id: number;
  slug: string;
  name: string;
  brand_name: string;
  brand_slug: string;
  year: number;
  body_style: BodyStyle;
  fuel_type: FuelType;
  horsepower: number;
  price_usd_min: number;
  price_usd_max: number;
  primary_image: string | null;
  rating: number | null;
  acceleration_0_100: number | null;
}

// ─── Filter & Sort Types ──────────────────────────────────────────────────────

export interface CarFilters {
  brand?: string;
  fuel_type?: FuelType | '';
  body_style?: BodyStyle | '';
  price_min?: number;
  price_max?: number;
  year_min?: number;
  year_max?: number;
  hp_min?: number;
  hp_max?: number;
  search?: string;
}

export type SortField = 'price_asc' | 'price_desc' | 'hp_desc' | 'rating_desc' | 'year_desc' | 'name_asc' | 'acceleration_asc';

// ─── Currency ─────────────────────────────────────────────────────────────────

export interface ExchangeRates {
  USD: number;
  INR: number;
  EUR: number;
  GBP: number;
  JPY: number;
  AED: number;
}

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  USD: '$',
  INR: '₹',
  EUR: '€',
  GBP: '£',
  JPY: '¥',
  AED: 'د.إ',
};
