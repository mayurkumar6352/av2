import { supabase } from './supabase';
import type { CarFilters, CarListItem, Car, PaginatedResponse, SortField } from '@/types';

const DEFAULT_PER_PAGE = 24;

// ─── List cars (paginated + filtered) ────────────────────────────────────────

export async function getCars(
  filters: CarFilters = {},
  sort: SortField = 'name_asc',
  page = 1,
  perPage = DEFAULT_PER_PAGE
): Promise<PaginatedResponse<CarListItem>> {
  const from = (page - 1) * perPage;
  const to = from + perPage - 1;

  let query = supabase
    .from('cars_view')  // materialized view — see schema
    .select('*', { count: 'exact' });

  // ── Filters ──
  if (filters.brand) {
    query = query.eq('brand_slug', filters.brand);
  }
  if (filters.fuel_type) {
    query = query.eq('fuel_type', filters.fuel_type);
  }
  if (filters.body_style) {
    query = query.eq('body_style', filters.body_style);
  }
  if (filters.price_min !== undefined) {
    query = query.gte('price_usd_min', filters.price_min);
  }
  if (filters.price_max !== undefined) {
    query = query.lte('price_usd_max', filters.price_max);
  }
  if (filters.year_min !== undefined) {
    query = query.gte('year', filters.year_min);
  }
  if (filters.year_max !== undefined) {
    query = query.lte('year', filters.year_max);
  }
  if (filters.hp_min !== undefined) {
    query = query.gte('horsepower', filters.hp_min);
  }
  if (filters.hp_max !== undefined) {
    query = query.lte('horsepower', filters.hp_max);
  }
  if (filters.search) {
    // Full-text search on name + brand — uses Postgres tsvector index
    query = query.textSearch('search_vector', filters.search, {
      type: 'websearch',
      config: 'english',
    });
  }

  // ── Sort ──
  switch (sort) {
    case 'price_asc':       query = query.order('price_usd_min', { ascending: true }); break;
    case 'price_desc':      query = query.order('price_usd_max', { ascending: false }); break;
    case 'hp_desc':         query = query.order('horsepower', { ascending: false }); break;
    case 'rating_desc':     query = query.order('rating', { ascending: false }); break;
    case 'year_desc':       query = query.order('year', { ascending: false }); break;
    case 'acceleration_asc': query = query.order('acceleration_0_100', { ascending: true }); break;
    default:                query = query.order('name', { ascending: true });
  }

  query = query.range(from, to);

  const { data, error, count } = await query;

  if (error) {
    console.error('[getCars]', error.message);
    throw new Error(error.message);
  }

  return {
    data: (data as CarListItem[]) ?? [],
    total: count ?? 0,
    page,
    per_page: perPage,
    total_pages: Math.ceil((count ?? 0) / perPage),
  };
}

// ─── Single car detail ────────────────────────────────────────────────────────

export async function getCarBySlug(slug: string): Promise<Car | null> {
  const { data, error } = await supabase
    .from('cars')
    .select(`
      *,
      brand:brands(*),
      spec:car_specs(*),
      price:car_prices(*),
      images:car_images(*)
    `)
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (error || !data) return null;

  // Sort images: primary first
  if (data.images) {
    data.images.sort((a: { is_primary: boolean; sort_order: number }, b: { is_primary: boolean; sort_order: number }) => {
      if (a.is_primary && !b.is_primary) return -1;
      if (!a.is_primary && b.is_primary) return 1;
      return a.sort_order - b.sort_order;
    });
    data.primary_image = data.images.find((img: { is_primary: boolean }) => img.is_primary)?.url ?? data.images[0]?.url ?? null;
  }

  return data as Car;
}

export async function getCarById(id: number): Promise<Car | null> {
  const { data, error } = await supabase
    .from('cars')
    .select(`
      *,
      brand:brands(*),
      spec:car_specs(*),
      price:car_prices(*),
      images:car_images(*)
    `)
    .eq('id', id)
    .single();

  if (error || !data) return null;
  return data as Car;
}

// ─── Search suggestions ───────────────────────────────────────────────────────

export async function searchCars(q: string, limit = 8): Promise<CarListItem[]> {
  const { data } = await supabase
    .from('cars_view')
    .select('id, slug, name, brand_name, year, primary_image, fuel_type, body_style, price_usd_min')
    .textSearch('search_vector', q, { type: 'websearch' })
    .limit(limit);

  return (data as CarListItem[]) ?? [];
}

// ─── Get brands list ─────────────────────────────────────────────────────────

export async function getBrands() {
  const { data } = await supabase
    .from('brands')
    .select('id, name, slug, country, logo_url')
    .order('name');
  return data ?? [];
}

// ─── Get filter aggregations ──────────────────────────────────────────────────

export async function getFilterMeta() {
  const { data } = await supabase
    .from('cars_view')
    .select('fuel_type, body_style, price_usd_min, price_usd_max, year')
    .eq('is_active', true);

  if (!data) return null;

  const fuels = [...new Set(data.map((r: { fuel_type: string }) => r.fuel_type))].filter(Boolean).sort();
  const bodies = [...new Set(data.map((r: { body_style: string }) => r.body_style))].filter(Boolean).sort();
  const prices = data.map((r: { price_usd_min: number }) => r.price_usd_min).filter(Boolean);
  const years = data.map((r: { year: number }) => r.year).filter(Boolean);

  return {
    fuel_types: fuels,
    body_styles: bodies,
    price_min: Math.min(...prices),
    price_max: Math.max(...prices),
    year_min: Math.min(...years),
    year_max: Math.max(...years),
  };
}

// ─── Similar cars ─────────────────────────────────────────────────────────────

export async function getSimilarCars(car: Car, limit = 4): Promise<CarListItem[]> {
  const { data } = await supabase
    .from('cars_view')
    .select('*')
    .eq('body_style', car.body_style)
    .neq('id', car.id)
    .gte('price_usd_min', (car.price?.price_usd_min ?? 0) * 0.7)
    .lte('price_usd_max', (car.price?.price_usd_max ?? 999999) * 1.3)
    .limit(limit);

  return (data as CarListItem[]) ?? [];
}
