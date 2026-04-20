import { NextRequest, NextResponse } from 'next/server';
import { getCars } from '@/lib/cars';
import type { CarFilters, SortField } from '@/types';

export const runtime = 'edge'; // Fast edge runtime

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  const filters: CarFilters = {
    brand:      searchParams.get('brand')      || undefined,
    fuel_type:  (searchParams.get('fuel_type') || undefined) as CarFilters['fuel_type'],
    body_style: (searchParams.get('body_style') || undefined) as CarFilters['body_style'],
    price_min:  searchParams.get('price_min')  ? Number(searchParams.get('price_min'))  : undefined,
    price_max:  searchParams.get('price_max')  ? Number(searchParams.get('price_max'))  : undefined,
    year_min:   searchParams.get('year_min')   ? Number(searchParams.get('year_min'))   : undefined,
    year_max:   searchParams.get('year_max')   ? Number(searchParams.get('year_max'))   : undefined,
    hp_min:     searchParams.get('hp_min')     ? Number(searchParams.get('hp_min'))     : undefined,
    hp_max:     searchParams.get('hp_max')     ? Number(searchParams.get('hp_max'))     : undefined,
    search:     searchParams.get('q')          || undefined,
  };

  const sort    = (searchParams.get('sort') || 'name_asc') as SortField;
  const page    = Math.max(1, Number(searchParams.get('page') || '1'));
  const perPage = Math.min(50, Math.max(12, Number(searchParams.get('per_page') || '24')));

  try {
    const result = await getCars(filters, sort, page, perPage);
    return NextResponse.json(result, {
      headers: {
        'Cache-Control': 's-maxage=60, stale-while-revalidate=300',
      },
    });
  } catch (err) {
    console.error('[/api/cars]', err);
    return NextResponse.json(
      { error: 'Failed to fetch cars', detail: (err as Error).message },
      { status: 500 }
    );
  }
}
