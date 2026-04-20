import { NextRequest, NextResponse } from 'next/server';
import { searchCars } from '@/lib/cars';

export const runtime = 'edge';

export async function GET(req: NextRequest) {
  const q = new URL(req.url).searchParams.get('q') ?? '';

  if (q.trim().length < 2) {
    return NextResponse.json([]);
  }

  try {
    const results = await searchCars(q.trim(), 8);
    return NextResponse.json(results, {
      headers: { 'Cache-Control': 's-maxage=30, stale-while-revalidate=120' },
    });
  } catch (err) {
    return NextResponse.json([], { status: 500 });
  }
}
