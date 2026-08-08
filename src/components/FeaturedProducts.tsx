'use client';

import React from 'react';
import { Product } from '@/types';
import { ProductCard } from './ProductCard';
import { Sparkles, Flame } from 'lucide-react';

interface FeaturedProductsProps {
  products: Product[];
  onOpenCart?: () => void;
}

export function FeaturedProducts({ products, onOpenCart }: FeaturedProductsProps) {
  const featured = products.filter((p) => p.isFeatured || p.isTrending).slice(0, 4);

  if (featured.length === 0) return null;

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 dark:bg-amber-950/80 border border-amber-500/30 text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest">
            <Flame className="w-3.5 h-3.5 fill-amber-500" /> Bestsellers & Top Picks
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight mt-2">
            Featured Products
          </h2>
        </div>
        <div className="flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400 font-medium">
          <Sparkles className="w-4 h-4 text-amber-500" /> Manufacturer Direct Stock
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {featured.map((product) => (
          <ProductCard key={product.id} product={product} onOpenCart={onOpenCart} />
        ))}
      </div>
    </section>
  );
}
