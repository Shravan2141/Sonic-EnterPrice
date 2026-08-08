import { NextResponse } from 'next/server';
import { createRazorpayOrder } from '@/lib/payments/razorpay';
import { reserveStockAtomic, rateLimitGuard } from '@/lib/redis/upstash';

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';

    // Rate limit check (5 attempts per minute)
    const rateLimit = await rateLimitGuard(`checkout_${ip}`, 5, 60);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many checkout attempts. Please try again shortly.' },
        { status: 429 }
      );
    }

    const { items, totalAmount, couponCode, customerDetails } = await req.json();

    if (
      !items ||
      !Array.isArray(items) ||
      items.length === 0 ||
      totalAmount === undefined ||
      totalAmount === null ||
      typeof totalAmount !== 'number' ||
      totalAmount < 0
    ) {
      return NextResponse.json({ error: 'Cart is empty or invalid order parameters.' }, { status: 400 });
    }

    // Atomic Stock Reservation for each item in cart via Upstash Redis
    for (const item of items) {
      const productId = item.product?.id || item.id;
      const quantity = item.quantity || 1;
      if (productId) {
        const reservation = await reserveStockAtomic(productId, quantity);
        if (!reservation.success) {
          return NextResponse.json(
            {
              error: `Stock allocation failed for ${item.product?.name || 'selected item'}. Insufficient stock.`,
            },
            { status: 409 }
          );
        }
      }
    }

    // Receipt ID for Razorpay transaction tracking
    const receiptId = `rcpt_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

    // Create official Razorpay Order
    const razorpayOrder = await createRazorpayOrder({
      amountInRupees: totalAmount,
      receiptId,
      notes: {
        customerEmail: customerDetails?.email || 'customer@example.com',
        couponCode: couponCode || 'NONE',
        itemCount: String(items.length),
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
    console.error('Razorpay order creation error:', error);
    return NextResponse.json({ error: 'Failed to initiate order payment session.' }, { status: 500 });
  }
}

