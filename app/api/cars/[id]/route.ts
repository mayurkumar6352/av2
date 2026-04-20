import { NextRequest, NextResponse } from 'next/server';
import { getCarBySlug, getCarById } from '@/lib/cars';

export const runtime = 'edge';

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = params;

  try {
    // Support both numeric ID and slug
    const car = isNaN(Number(id))
      ? await getCarBySlug(id)
      : await getCarById(Number(id));

    if (!car) {
      return NextResponse.json({ error: 'Car not found' }, { status: 404 });
    }

    return NextResponse.json(car, {
      headers: {
        'Cache-Control': 's-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch (err) {
    return NextResponse.json(
      { error: 'Failed to fetch car', detail: (err as Error).message },
      { status: 500 }
    );
  }
}
