import { Suspense } from 'react';
import { MOCK_PRODUCTS, MOCK_CATEGORIES } from '@/lib/db/firestore';
import HomeClient from './HomeClient';

// Rule 1: Incremental Static Regeneration (ISR) configuration
export const revalidate = 3600;

export default async function HomePage() {
  // ISR cached fetch of catalog products & categories
  const products = MOCK_PRODUCTS;
  const categories = MOCK_CATEGORIES;

  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">Loading Glass Catalog...</div>}>
      <HomeClient initialProducts={products} categories={categories} />
    </Suspense>
  );
}
