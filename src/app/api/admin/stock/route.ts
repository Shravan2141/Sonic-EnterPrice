import { NextResponse } from 'next/server';
import { updateMasterStock, getMasterStock } from '@/lib/db/supabase';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const productId = searchParams.get('productId');

  if (!productId) {
    return NextResponse.json({ error: 'Missing productId parameter.' }, { status: 400 });
  }

  const stock = await getMasterStock(productId);
  return NextResponse.json({ success: true, stock });
}

export async function POST(req: Request) {
  try {
    const { productId, newStock } = await req.json();

    if (!productId || typeof newStock !== 'number' || newStock < 0) {
      return NextResponse.json({ error: 'Invalid productId or newStock counter.' }, { status: 400 });
    }

    const updated = await updateMasterStock(productId, newStock);

    return NextResponse.json({
      success: true,
      stock: updated,
      message: 'Master stock updated in Supabase PostgreSQL (PgBouncer port 6543).',
    });
  } catch (error) {
    console.error('Error updating master stock:', error);
    return NextResponse.json({ error: 'Failed to update master stock count.' }, { status: 500 });
  }
}
