import React from 'react';
import { MOCK_PRODUCTS, MOCK_CATEGORIES } from '@/lib/db/constants';
import ShopBentoClient from './ShopBentoClient';

export const revalidate = 3600; // ISR catalog revalidation 3600s

export default async function ShopBentoPage() {
  const products = MOCK_PRODUCTS;
  const categories = MOCK_CATEGORIES;

  return <ShopBentoClient products={products} categories={categories} />;
}
