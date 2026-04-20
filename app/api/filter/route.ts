import { NextResponse } from 'next/server';
import { getFilterMeta, getBrands } from '@/lib/cars';

export const runtime = 'edge';

export async function GET() {
  try {
    const [meta, brands] = await Promise.all([getFilterMeta(), getBrands()]);
    return NextResponse.json({ ...meta, brands }, {
      headers: { 'Cache-Control': 's-maxage=300, stale-while-revalidate=600' },
    });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to load filter metadata' }, { status: 500 });
  }
}
