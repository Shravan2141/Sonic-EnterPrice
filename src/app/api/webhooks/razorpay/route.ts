import { NextResponse } from 'next/server';
import { verifyRazorpayWebhookHmac } from '@/lib/razorpay/instance';
import { queueRazorpayWebhook } from '@/lib/upstash/qstash';
import { recordCompletedOrder } from '@/lib/db/supabase';
import { updateLiveOrderStatus } from '@/lib/db/firestore';

export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature') || '';

    // 1. Cryptographic HMAC-SHA256 signature validation
    const isValidSignature = verifyRazorpayWebhookHmac(rawBody, signature);
    if (!isValidSignature) {
      return NextResponse.json({ error: 'Cryptographic signature mismatch.' }, { status: 401 });
    }

    const payload = JSON.parse(rawBody || '{}');
    const razorpayOrderId = payload.payload?.payment?.entity?.order_id || payload.razorpayOrderId || `order_${Date.now()}`;
    const razorpayPaymentId = payload.payload?.payment?.entity?.id || payload.razorpayPaymentId || `pay_${Date.now()}`;

    // 2. Buffer webhook payload into Upstash QStash queue
    const queueResult = await queueRazorpayWebhook(payload);

    // 3. Insert financial order record into Supabase PostgreSQL (PgBouncer Port 6543)
    await recordCompletedOrder({
      id: razorpayOrderId,
      razorpayOrderId,
      razorpayPaymentId,
      customerEmail: payload.payload?.payment?.entity?.email || 'customer@example.com',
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

    // 4. Mirror status to Firebase Firestore live order delivery listener
    await updateLiveOrderStatus(razorpayOrderId, 'PROCESSING', 2);

    return NextResponse.json({
      success: true,
      message: 'Razorpay webhook cryptographically verified and buffered in QStash queue.',
      messageId: queueResult.messageId,
    });
  } catch (error) {
    console.error('Razorpay webhook verification failure:', error);
    return NextResponse.json({ error: 'Failed processing Razorpay webhook.' }, { status: 500 });
  }
}
