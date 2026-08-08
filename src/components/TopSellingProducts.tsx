'use client';

import React from 'react';
import { Product } from '@/types';
import { ProductCard } from './ProductCard';
import { TrendingUp, ShieldCheck } from 'lucide-react';

interface TopSellingProductsProps {
  products: Product[];
  onOpenCart?: () => void;
}

export function TopSellingProducts({ products, onOpenCart }: TopSellingProductsProps) {
  // Sort products by rating & review count for top-selling rank
  const topSelling = [...products]
    .sort((a, b) => b.reviewCount * b.rating - a.reviewCount * a.rating)
    .slice(0, 4);

  if (topSelling.length === 0) return null;

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 dark:bg-red-950/80 border border-red-500/30 text-[11px] font-bold text-red-600 dark:text-red-400 uppercase tracking-widest">
            <TrendingUp className="w-3.5 h-3.5" /> High Demand Equipment
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight mt-2">
            Top Selling Products
          </h2>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          Verified Bulk Sales Units
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {topSelling.map((product) => (
          <ProductCard key={product.id} product={product} onOpenCart={onOpenCart} />
        ))}
      </div>
    </section>
  );
}
