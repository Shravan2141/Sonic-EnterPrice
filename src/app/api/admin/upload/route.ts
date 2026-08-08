import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';

/**
 * Server-side Cloudinary image upload.
 * CLOUDINARY_API_SECRET never leaves the server.
 * Accepts multipart/form-data with a "file" field.
 */

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'ixlp0cid',
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }

    // Convert File to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to Cloudinary
    const result = await new Promise<{ secure_url: string; public_id: string }>(
      (resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: 'sonic-enterprise',
            resource_type: 'image',
            format: 'webp',
            transformation: [{ quality: 'auto:good', fetch_format: 'auto' }],
          },
          (error, result) => {
            if (error || !result) return reject(error || new Error('Upload failed'));
            resolve(result as { secure_url: string; public_id: string });
          }
        );
        uploadStream.end(buffer);
      }
    );

    return NextResponse.json({
      success: true,
      url: result.secure_url,
      publicId: result.public_id,
    });
  } catch (error) {
    console.error('[POST /api/admin/upload]', error);
    return NextResponse.json({ error: 'Image upload failed.' }, { status: 500 });
  }
}
