/**
 * Hybrid Image Pipeline:
 * Master high-res assets stored in Cloudflare R2 ($0 egress costs).
 * On-the-fly delivery & WebP/AVIF auto-format optimization via Cloudinary.
 */

const R2_PUBLIC_DOMAIN = process.env.NEXT_PUBLIC_R2_DOMAIN || 'https://pub-r2.ecom-store.dev';
const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'demo';

export interface ImageTransformOptions {
  width?: number;
  height?: number;
  quality?: 'auto' | 'auto:good' | 'auto:best' | number;
  format?: 'auto' | 'webp' | 'avif' | 'png' | 'jpg';
  crop?: 'fill' | 'fit' | 'limit' | 'thumb';
}

/**
 * Generate a dynamic Cloudinary transformation URL pointing to Cloudflare R2 master image
 */
export function getOptimizedImageUrl(
  r2KeyOrUrl: string,
  options: ImageTransformOptions = {}
): string {
  if (!r2KeyOrUrl) {
    return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80';
  }

  // Handle direct HTTP URLs (e.g. Unsplash placeholders during dev)
  if (r2KeyOrUrl.startsWith('http://') || r2KeyOrUrl.startsWith('https://')) {
    if (r2KeyOrUrl.includes('images.unsplash.com')) {
      const cleanUrl = r2KeyOrUrl.split('?')[0];
      const widthParam = options.width || 800;
      return `${cleanUrl}?w=${widthParam}&auto=format&fit=crop&q=80`;
    }
    return r2KeyOrUrl;
  }

  const {
    width = 800,
    height,
    quality = 'auto',
    format = 'auto',
    crop = 'limit',
  } = options;

  // Constructs R2 origin URL
  const r2Url = `${R2_PUBLIC_DOMAIN}/${r2KeyOrUrl.replace(/^\//, '')}`;

  // Cloudinary fetch URL format: https://res.cloudinary.com/<cloud_name>/image/fetch/<transformations>/<remote_url>
  const cropStr = crop ? `c_${crop},` : '';
  const heightStr = height ? `h_${height},` : '';
  const widthStr = width ? `w_${width},` : '';
  const transformPath = `${cropStr}${widthStr}${heightStr}f_${format},q_${quality}`;

  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/fetch/${transformPath}/${encodeURIComponent(
    r2Url
  )}`;
}

/**
 * Generates an SVG Blur Placeholder data URI for smooth image loading transitions
 */
export function getBlurDataUrl(width = 10, height = 10): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
    <filter id="b" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="1.5" />
    </filter>
    <rect width="100%" height="100%" fill="#1e293b" />
    <rect width="100%" height="100%" fill="#3b82f6" opacity="0.15" filter="url(#b)" />
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}
