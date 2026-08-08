'use client';

import React from 'react';
import { Product } from '@/types';
import { ProductCard } from './ProductCard';
import { PackageX } from 'lucide-react';

interface ProductGridProps {
  products: Product[];
  onOpenCart?: () => void;
}

export function ProductGrid({ products, onOpenCart }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="glass-card p-12 text-center flex flex-col items-center justify-center space-y-4 my-8">
        <div className="w-14 h-14 rounded-full bg-red-500/10 dark:bg-red-950/60 border border-red-500/30 flex items-center justify-center text-red-600 dark:text-red-400">
          <PackageX className="w-7 h-7" />
        </div>
        <h3 className="text-lg font-bold text-zinc-900 dark:text-slate-200">No Matching Products Found</h3>
        <p className="text-xs text-zinc-500 dark:text-slate-400 max-w-sm">
          Try adjusting your search terms or expanding your filter limit to view available hardware.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} onOpenCart={onOpenCart} />
      ))}
    </div>
  );
}
