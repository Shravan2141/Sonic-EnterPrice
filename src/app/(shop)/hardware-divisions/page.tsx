import { getAllProducts, getAllCategories } from '@/lib/db/firestore';
import HardwareDivisionsClient from './HardwareDivisionsClient';

export const revalidate = 60;

export const metadata = {
  title: 'Hardware Divisions Catalog — Sonic Enterprise',
  description: 'Explore full hardware divisions, certified 4K CCTV surveillance cameras, digital electronic weighing scales, and biometric access control systems.',
};

export default async function HardwareDivisionsPage() {
  const [products, categories] = await Promise.all([
    getAllProducts(),
    getAllCategories(),
  ]);

  return <HardwareDivisionsClient initialProducts={products} categories={categories} />;
}
