import { NextResponse } from 'next/server';
import { getAllProducts, upsertProductInFirestore } from '@/lib/db/firestore';
import { getOptimizedImageUrl } from '@/lib/cloudinary/image-pipeline';

export async function GET() {
  try {
    const products = await getAllProducts();
    return NextResponse.json({ success: true, products });
  } catch (error) {
    console.error('Error fetching admin products:', error);
    return NextResponse.json({ error: 'Failed to retrieve product list.' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.name || !body.price) {
      return NextResponse.json({ error: 'Name and price are required fields.' }, { status: 400 });
    }

    // Hybrid image pipeline: build R2 key + Cloudinary dynamic URL if image is uploaded
    const r2Key = body.r2Key || `products/${body.name.toLowerCase().replace(/\s+/g, '-')}.jpg`;
    const cloudinaryUrl = getOptimizedImageUrl(r2Key);

    const updatedProduct = await upsertProductInFirestore({
      ...body,
      images: [
        {
          r2Key,
          cloudinaryUrl: body.cloudinaryUrl || cloudinaryUrl,
          alt: body.name,
        },
      ],
    });

    return NextResponse.json({
      success: true,
      product: updatedProduct,
      message: 'Product updated successfully in Firestore single-document bundle.',
    });
  } catch (error) {
    console.error('Error upserting admin product:', error);
    return NextResponse.json({ error: 'Failed to update product.' }, { status: 500 });
  }
}
