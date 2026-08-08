/**
 * Hybrid Media Pipeline:
 * Master high-res images stored in Cloudflare R2 ($0 egress fees).
 * Dynamic WebP/AVIF format optimization & on-the-fly transformations via Cloudinary Fetch URL Engine.
 */

const R2_PUBLIC_DOMAIN = process.env.NEXT_PUBLIC_R2_DOMAIN || 'https://pub-r2.ecom-store.dev';
const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'demo';

export interface CloudinaryTransformOptions {
  width?: number;
  height?: number;
  crop?: 'fill' | 'fit' | 'limit' | 'thumb';
  quality?: 'auto' | 'auto:good' | 'auto:best' | number;
  format?: 'auto' | 'webp' | 'avif' | 'png' | 'jpg';
}

/**
 * Constructs dynamic Cloudinary fetch URL pointing to Cloudflare R2 master image
 * Engine Format: res.cloudinary.com/<cloud>/image/fetch/w_600,h_600,c_fill,f_auto,q_auto/<r2_url>
 */
export function getCloudinaryFetchUrl(
  r2KeyOrUrl: string,
  options: CloudinaryTransformOptions = {}
): string {
  if (!r2KeyOrUrl) {
    return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80';
  }

  // Handle direct HTTP image links (e.g. Unsplash placeholders)
  if (r2KeyOrUrl.startsWith('http://') || r2KeyOrUrl.startsWith('https://')) {
    if (r2KeyOrUrl.includes('images.unsplash.com')) {
      const cleanUrl = r2KeyOrUrl.split('?')[0];
      const w = options.width || 800;
      return `${cleanUrl}?w=${w}&auto=format&fit=crop&q=80`;
    }
    return r2KeyOrUrl;
  }

  const {
    width = 600,
    height = 600,
    crop = 'fill',
    quality = 'auto',
    format = 'auto',
  } = options;

  const r2MasterUrl = `${R2_PUBLIC_DOMAIN}/${r2KeyOrUrl.replace(/^\//, '')}`;
  const transformParams = `w_${width},h_${height},c_${crop},f_${format},q_${quality}`;

  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/fetch/${transformParams}/${encodeURIComponent(
    r2MasterUrl
  )}`;
}
