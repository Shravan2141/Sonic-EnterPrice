import { NextResponse } from 'next/server';
import { rateLimitGuard, reserveStockAtomic } from '@/lib/redis/upstash';

export async function POST(req: Request) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';

    // 1. Sliding window rate limit protection
    const rateLimit = await rateLimitGuard(`reserve_${ip}`, 10, 60);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many reservation requests. Please wait a moment.' },
        { status: 429, headers: { 'Retry-After': String(rateLimit.resetInSeconds) } }
      );
    }

    const { productId, quantity } = await req.json();
    if (!productId || !quantity || quantity < 1) {
      return NextResponse.json({ error: 'Invalid productId or quantity.' }, { status: 400 });
    }

    // 2. Upstash Redis Atomic Stock Reservation (DECR)
    const reservation = await reserveStockAtomic(productId, quantity);

    if (!reservation.success) {
      return NextResponse.json(
        { success: false, message: reservation.message || 'Stock allocation unavailable.' },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      remainingStock: reservation.remainingStock,
      reservationToken: reservation.reservationToken,
      expiresInSeconds: 900, // 15 minute stock hold
    });
  } catch (error) {
    console.error('Error reserving atomic stock:', error);
    return NextResponse.json({ error: 'Internal server error during stock reservation.' }, { status: 500 });
  }
}
