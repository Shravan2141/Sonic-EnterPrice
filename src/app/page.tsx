import { MOCK_PRODUCTS, MOCK_CATEGORIES } from '@/lib/db/firestore';
import HomeClient from './HomeClient';

// Incremental Static Regeneration (ISR) configuration
export const revalidate = 3600;

export default async function HomePage() {
  const products = MOCK_PRODUCTS;
  const categories = MOCK_CATEGORIES;

  return <HomeClient initialProducts={products} categories={categories} />;
}
