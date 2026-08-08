import { getOptimizedImageUrl } from '@/lib/cloudinary/image-pipeline';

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
  return getOptimizedImageUrl(r2KeyOrUrl, options as any);
}
