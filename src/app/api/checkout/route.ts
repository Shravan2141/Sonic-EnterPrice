import { NextResponse } from 'next/server';
import { enforceRateLimit, reserveStockRedis } from '@/lib/upstash/redis';
import { createRazorpayOrder } from '@/lib/payments/razorpay';

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';

    // 1. Upstash Redis Sliding Window Rate Limiting (5 requests per 10s)
    const rateLimit = await enforceRateLimit(ip, 5, 10);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait 10 seconds.' },
        { status: 429 }
      );
    }

    const { items, totalAmount, customerDetails } = await req.json();
    if (!items || !Array.isArray(items) || items.length === 0 || !totalAmount) {
      return NextResponse.json({ error: 'Invalid checkout parameters.' }, { status: 400 });
    }

    // 2. Upstash Redis Atomic Stock Reservation (DECR)
    for (const item of items) {
      const reservation = await reserveStockRedis(item.product.id, item.quantity);
      if (!reservation.success) {
        return NextResponse.json(
          { error: `Insufficient stock for ${item.product.name}.` },
          { status: 409 }
        );
      }
    }

    // 3. Razorpay Order Initialization
    const receiptId = `rcpt_${Date.now()}`;
    const razorpayOrder = await createRazorpayOrder({
      amountInRupees: totalAmount,
      receiptId,
      notes: {
        customerEmail: customerDetails?.email || 'customer@example.com',
      },
    });

    return NextResponse.json({
      success: true,
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_mockkey123456',
    });
  } catch (error) {
    console.error('Checkout API error:', error);
    return NextResponse.json({ error: 'Failed to process checkout session.' }, { status: 500 });
  }
}
