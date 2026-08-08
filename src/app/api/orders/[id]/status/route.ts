import { NextResponse } from 'next/server';
import { getLiveOrderStatus } from '@/lib/db/firestore';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const status = await getLiveOrderStatus(id);
    return NextResponse.json(status);
  } catch (error) {
    console.error('Order status fetch error:', error);
    return NextResponse.json({ error: 'Failed to fetch order status' }, { status: 500 });
  }
}
