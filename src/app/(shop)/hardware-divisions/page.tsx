import { Suspense } from 'react';
import { MOCK_PRODUCTS, MOCK_CATEGORIES } from '@/lib/db/firestore';
import HardwareDivisionsClient from './HardwareDivisionsClient';

export const revalidate = 3600;

export const metadata = {
  title: 'Hardware Divisions Catalog — Sonic Enterprise',
  description: 'Explore full hardware divisions, certified 4K CCTV surveillance cameras, digital electronic weighing scales, and biometric access control systems.',
};

export default async function HardwareDivisionsPage() {
  const products = MOCK_PRODUCTS;
  const categories = MOCK_CATEGORIES;

  return (
    <Suspense fallback={<div className="min-h-screen bg-black text-white flex items-center justify-center">Loading Hardware Divisions Catalog...</div>}>
      <HardwareDivisionsClient initialProducts={products} categories={categories} />
    </Suspense>
  );
}
