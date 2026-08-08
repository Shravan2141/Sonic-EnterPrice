import { NextResponse } from 'next/server';
import { rateLimitGuard } from '@/lib/redis/upstash';
import { validateCouponCode } from '@/lib/db/supabase';

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';

    // Rate limiting to prevent brute forcing promo codes
    const rateLimit = await rateLimitGuard(`coupon_${ip}`, 5, 60);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many coupon validation attempts. Try again later.' },
        { status: 429 }
      );
    }

    const { code, cartSubtotal } = await req.json();

    if (!code || typeof cartSubtotal !== 'number') {
      return NextResponse.json({ error: 'Missing code or cart subtotal.' }, { status: 400 });
    }

    const result = await validateCouponCode(code, cartSubtotal);

    if (!result.valid) {
      return NextResponse.json({ success: false, message: result.message }, { status: 400 });
    }

    const coupon = result.coupon!;
    let discountAmount = 0;

    if (coupon.discountType === 'percentage') {
      discountAmount = (cartSubtotal * coupon.discountValue) / 100;
      if (coupon.maxDiscount && discountAmount > coupon.maxDiscount) {
        discountAmount = coupon.maxDiscount;
      }
    } else {
      discountAmount = coupon.discountValue;
    }

    return NextResponse.json({
      success: true,
      coupon,
      discountAmount: Math.round(discountAmount),
      finalTotal: Math.max(0, cartSubtotal - discountAmount),
    });
  } catch (error) {
    console.error('Coupon validation error:', error);
    return NextResponse.json({ error: 'Failed to process coupon validation.' }, { status: 500 });
  }
}
