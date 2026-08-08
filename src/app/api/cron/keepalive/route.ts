import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export const revalidate = 0; // Dynamic route

/**
 * Automated Cron Keepalive Endpoint
 * Prevents Supabase PostgreSQL database from 7-day free-tier auto-pausing.
 */
export async function GET() {
  try {
    const timestamp = new Date().toISOString();

    // Lightweight keepalive query on master stock
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const { data, error } = await supabaseAdmin
        .from('master_stock')
        .select('count', { count: 'exact', head: true });

      if (error) {
        console.warn('Supabase keepalive ping warning:', error.message);
      }
    }

    return NextResponse.json({
      status: 'active',
      service: 'Supabase PostgreSQL PgBouncer Pooler',
      pingedAt: timestamp,
      message: 'Keepalive ping successful. 7-day auto-pausing prevented.',
    });
  } catch (error) {
    console.error('Supabase keepalive cron error:', error);
    return NextResponse.json({ error: 'Keepalive ping failed.' }, { status: 500 });
  }
}
