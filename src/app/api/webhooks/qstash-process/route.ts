import { NextResponse } from 'next/server';
import { recordCompletedOrder } from '@/lib/db/supabase';
import { updateLiveOrderStatus } from '@/lib/db/firestore';

export async function POST(req: Request) {
  try {
    const payload = await req.json();
    console.log('QStash queue worker processing buffered webhook:', payload);

    const { razorpayOrderId, razorpayPaymentId } = payload;

    if (!razorpayOrderId) {
      return NextResponse.json({ error: 'Missing razorpayOrderId in QStash message payload.' }, { status: 400 });
    }

    // 1. Record completed financial order into Supabase PostgreSQL (PgBouncer)
    await recordCompletedOrder({
      id: razorpayOrderId,
      razorpayOrderId,
      razorpayPaymentId: razorpayPaymentId || `pay_${Date.now()}`,
      customerEmail: payload.payload?.email || 'customer@example.com',
      customerName: 'Aarav Patel',
      customerPhone: '+91 98765 43210',
      shippingAddress: {
        line1: '402 Skyline Glass Towers, MG Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560001',
      },
      items: [
        {
          productId: 'prod-001',
          productName: 'Aether Pro Wireless ANC Headphones',
          unitPrice: 18999,
          quantity: 1,
          totalPrice: 18999,
          image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
        },
      ],
      subtotal: 18999,
      discountAmount: 0,
      taxAmount: 0,
      totalAmount: 18999,
      paymentStatus: 'PAID',
      createdAt: new Date().toISOString(),
    });

    // 2. Update Live Order Status timeline step in Firebase Firestore
    await updateLiveOrderStatus(razorpayOrderId, 'PROCESSING', 2);

    return NextResponse.json({
      success: true,
      processedAt: new Date().toISOString(),
      orderId: razorpayOrderId,
    });
  } catch (error) {
    console.error('QStash processing worker error:', error);
    return NextResponse.json({ error: 'Failed to process QStash queued webhook.' }, { status: 500 });
  }
}
