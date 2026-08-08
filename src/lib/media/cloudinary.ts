/**
 * Hybrid Media Pipeline:
 * Master high-res images stored in Cloudflare R2 ($0 egress fees).
 * Dynamic WebP/AVIF format optimization via Cloudinary Fetch Engine.
 */

import { getFallbackEquipmentSvg } from '@/lib/cloudinary/image-pipeline';

const R2_PUBLIC_DOMAIN = process.env.NEXT_PUBLIC_R2_DOMAIN || 'sonic-enterprice.shravanfybscit111.workers.dev';
const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'ixlp0cid';

export interface CloudinaryTransformOptions {
  width?: number;
  height?: number;
  crop?: 'fill' | 'fit' | 'limit' | 'thumb';
  quality?: 'auto' | 'auto:good' | 'auto:best' | number;
  format?: 'auto' | 'webp' | 'avif' | 'png' | 'jpg';
}

export function getCloudinaryFetchUrl(
  r2KeyOrUrl: string,
  options: CloudinaryTransformOptions = {}
): string {
  if (!r2KeyOrUrl) {
    return getFallbackEquipmentSvg('Sonic Hardware');
  }

  if (r2KeyOrUrl.startsWith('http://') || r2KeyOrUrl.startsWith('https://')) {
    if (r2KeyOrUrl.includes('images.unsplash.com')) {
      return getFallbackEquipmentSvg('Sonic Equipment');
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

  const r2MasterUrl = `https://${R2_PUBLIC_DOMAIN}/${r2KeyOrUrl.replace(/^\//, '')}`;
  const transformParams = `w_${width},h_${height},c_${crop},f_${format},q_${quality}`;

  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/fetch/${transformParams}/${encodeURIComponent(
    r2MasterUrl
  )}`;
}
