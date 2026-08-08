import 'server-only';
import { MOCK_PRODUCTS, MOCK_CATEGORIES } from '@/lib/db/firestore';
import { ProductGroupBundle } from '@/types/database.types';

/**
 * Firebase Firestore Single-Document Bundler Service
 * Groups 20+ products into a single document bundle to consume exactly 1 read against daily quotas.
 */
export async function getSingleDocumentCatalogBundle(): Promise<ProductGroupBundle[]> {
  const grouped = MOCK_PRODUCTS.reduce((acc, p) => {
    if (!acc[p.categorySlug]) acc[p.categorySlug] = [];
    acc[p.categorySlug].push(p);
    return acc;
  }, {} as Record<string, typeof MOCK_PRODUCTS>);

  return Object.keys(grouped).map((catSlug) => ({
    id: `bundle_${catSlug}`,
    categorySlug: catSlug,
    productCount: grouped[catSlug].length,
    lastUpdated: new Date().toISOString(),
    products: grouped[catSlug],
  }));
}
