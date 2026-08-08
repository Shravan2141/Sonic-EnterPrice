import { Product, Category, ProductReview } from '@/types';

export interface BrandItem {
  id: string;
  name: string;
  slug: string;
  logo: string;
  description: string;
}

/* ─── Brands (still in-memory; not yet a Firestore collection) ── */
export const MOCK_BRANDS: BrandItem[] = [];

/* ─── Legacy mock data (kept for compatibility with existing imports) ── */
export const MOCK_PRODUCTS: Product[] = [];
export const MOCK_CATEGORIES: Category[] = [];
export const MOCK_REVIEWS: ProductReview[] = [];
