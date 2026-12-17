import { NextRequest, NextResponse } from 'next/server';
import { fetchCitiesByProvince, fetchProvinces } from '@/app/lib/data';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const parentCode = searchParams.get('parent_code');

    if (parentCode) {
      const cities = await fetchCitiesByProvince(parentCode);
      return NextResponse.json({ data: cities });
    }

    const provinces = await fetchProvinces();
    return NextResponse.json({ data: provinces });
  } catch (error) {
    console.error('Error fetching regions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch region data.' },
      { status: 500 },
    );
  }
}
