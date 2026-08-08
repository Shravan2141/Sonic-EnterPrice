import { NextResponse } from 'next/server';
import { updateLiveOrderStatus } from '@/lib/db/firestore';

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { status, step } = body;

    if (!status || typeof step !== 'number') {
      return NextResponse.json({ error: 'Invalid status payload' }, { status: 400 });
    }

    const updated = await updateLiveOrderStatus(id, status, step);

    return NextResponse.json({ success: true, order: updated }, { status: 200 });
  } catch (error) {
    console.error('Fulfillment API error:', error);
    return NextResponse.json({ error: 'Failed to update order status' }, { status: 500 });
  }
}
