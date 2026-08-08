import { getAllProducts, getAllCategories } from '@/lib/db/firestore';
import HomeClient from './HomeClient';

// Revalidate every 60 seconds so all users see fresh data from Firestore
export const revalidate = 60;

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    getAllProducts(),
    getAllCategories(),
  ]);

  return <HomeClient initialProducts={products} categories={categories} />;
}
