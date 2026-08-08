import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { id, code, discountType, discountValue, minOrderValue, active, validUntil } = body;

    if (!code || !discountType || discountValue === undefined) {
      return NextResponse.json({ error: 'Missing required fields: code, discountType, discountValue' }, { status: 400 });
    }

    const coupon = {
      id: id || `cpn_${Date.now()}`,
      code: code.toUpperCase(),
      discountType,
      discountValue: Number(discountValue),
      minOrderValue: Number(minOrderValue) || 0,
      active: active !== false,
      validUntil: validUntil || '2099-12-31',
    };

    // TODO: Persist to Supabase
    // const supabase = getSupabaseAdmin();
    // await supabase.from('coupons').insert(coupon);

    return NextResponse.json({ success: true, coupon });
  } catch (error) {
    console.error('[COUPONS POST]', error);
    return NextResponse.json({ error: 'Failed to create coupon' }, { status: 500 });
  }
}

export async function GET() {
  try {
    // TODO: Fetch from Supabase
    return NextResponse.json({ success: true, coupons: [] });
  } catch (error) {
    console.error('[COUPONS GET]', error);
    return NextResponse.json({ error: 'Failed to fetch coupons' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Coupon ID required' }, { status: 400 });

    // TODO: Delete from Supabase
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[COUPONS DELETE]', error);
    return NextResponse.json({ error: 'Failed to delete coupon' }, { status: 500 });
  }
}
