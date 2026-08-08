import 'server-only';

/**
 * Cloudflare R2 Master Object Storage Service
 * Handles zero-egress asset key generation and public URL resolution.
 */

const R2_PUBLIC_DOMAIN = process.env.NEXT_PUBLIC_R2_DOMAIN || 'https://pub-r2.ecom-store.dev';

export function getR2MasterUrl(objectKey: string): string {
  if (!objectKey) return '';
  if (objectKey.startsWith('http://') || objectKey.startsWith('https://')) return objectKey;
  return `${R2_PUBLIC_DOMAIN}/${objectKey.replace(/^\//, '')}`;
}
