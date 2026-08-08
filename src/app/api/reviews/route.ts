import { NextResponse } from 'next/server';
import { ProductReview } from '@/types';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { productId, userName, rating, comment } = body;

    if (!productId || !userName || !rating || !comment) {
      return NextResponse.json({ error: 'Missing required review fields' }, { status: 400 });
    }

    const newReview: ProductReview = {
      id: `rev-${Date.now()}`,
      productId,
      userName,
      rating: Number(rating),
      comment,
      createdAt: new Date().toISOString(),
      verifiedPurchase: true,
    };

    return NextResponse.json({ success: true, review: newReview }, { status: 201 });
  } catch (error) {
    console.error('Review API error:', error);
    return NextResponse.json({ error: 'Failed to record product review' }, { status: 500 });
  }
}
