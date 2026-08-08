import { NextResponse } from 'next/server';
import { getAllProducts, upsertProductInFirestore } from '@/lib/db/firestore';

export async function GET() {
  try {
    const products = await getAllProducts();
    return NextResponse.json({ success: true, products });
  } catch (error) {
    console.error('[GET /api/admin/products]', error);
    return NextResponse.json({ error: 'Failed to retrieve products.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.name || !body.price) {
      return NextResponse.json({ error: 'Name and price are required.' }, { status: 400 });
    }

    const product = await upsertProductInFirestore(body);

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error('[POST /api/admin/products]', error);
    return NextResponse.json({ error: 'Failed to create product.' }, { status: 500 });
  }
}
