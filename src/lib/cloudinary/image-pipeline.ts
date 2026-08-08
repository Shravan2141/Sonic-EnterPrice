/**
 * Hybrid Image Pipeline:
 * Primary: Cloudinary CDN on-the-fly WebP/AVIF auto-optimization.
 * Secondary Backup: Cloudflare R2 CDN ($0 egress fees).
 * Fallback: Vector SVG Data URIs for instant 0-dependency offline rendering.
 */

const R2_PUBLIC_DOMAIN = process.env.NEXT_PUBLIC_R2_DOMAIN || 'sonic-enterprice.shravanfybscit111.workers.dev';
const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'ixlp0cid';

export interface ImageTransformOptions {
  width?: number;
  height?: number;
  quality?: 'auto' | 'auto:good' | 'auto:best' | number;
  format?: 'auto' | 'webp' | 'avif' | 'png' | 'jpg';
  crop?: 'fill' | 'fit' | 'limit' | 'thumb';
}

export function getFallbackEquipmentSvg(label: string = 'Sonic Equipment'): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
    <rect width="600" height="600" fill="#09090b"/>
    <circle cx="300" cy="280" r="160" fill="#18181b" stroke="#ef4444" stroke-width="4" stroke-opacity="0.3"/>
    <path d="M220 240 L380 240 L380 320 L220 320 Z" fill="#27272a" stroke="#ef4444" stroke-width="6"/>
    <circle cx="300" cy="280" r="40" fill="#09090b" stroke="#ef4444" stroke-width="4"/>
    <text x="300" y="440" font-family="sans-serif" font-size="20" font-weight="bold" fill="#f4f4f5" text-anchor="middle">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Generate an optimized Cloudinary transformation URL pointing to Cloudflare R2 or direct Cloudinary assets
 */
export function getOptimizedImageUrl(
  r2KeyOrUrl: string,
  options: ImageTransformOptions = {}
): string {
  if (!r2KeyOrUrl) {
    return getFallbackEquipmentSvg('Sonic Equipment');
  }

  // Handle direct HTTP URLs
  if (r2KeyOrUrl.startsWith('http://') || r2KeyOrUrl.startsWith('https://')) {
    if (r2KeyOrUrl.includes('res.cloudinary.com')) {
      return r2KeyOrUrl;
    }
    if (r2KeyOrUrl.includes('images.unsplash.com')) {
      // Direct replacement for any leftover unsplash references
      return getFallbackEquipmentSvg('Sonic Hardware');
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

  // Constructs R2 origin URL backup
  const r2Url = `https://${R2_PUBLIC_DOMAIN}/${r2KeyOrUrl.replace(/^\//, '')}`;

  // Cloudinary fetch URL format
  const cropStr = crop ? `c_${crop},` : '';
  const heightStr = height ? `h_${height},` : '';
  const widthStr = width ? `w_${width},` : '';
  const transformPath = `${cropStr}${widthStr}${heightStr}f_${format},q_${quality}`;

  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/fetch/${transformPath}/${encodeURIComponent(
    r2Url
  )}`;
}

/**
 * Generates an SVG Blur Placeholder data URI
 */
export function getBlurDataUrl(width = 10, height = 10): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
    <filter id="b" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="1.5" />
    </filter>
    <rect width="100%" height="100%" fill="#09090b" />
    <rect width="100%" height="100%" fill="#ef4444" opacity="0.2" filter="url(#b)" />
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}
