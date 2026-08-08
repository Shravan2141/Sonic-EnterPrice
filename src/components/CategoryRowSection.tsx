'use client';

import React, { useRef } from 'react';
import { Product, Category } from '@/types';
import { ProductCard } from './ProductCard';
import { ChevronLeft, ChevronRight, ArrowRight, Layers } from 'lucide-react';
import { motion } from 'framer-motion';

interface CategoryRowSectionProps {
  category: Category;
  products: Product[];
  onOpenCart?: () => void;
  onSelectCategory?: (slug: string) => void;
}

export function CategoryRowSection({
  category,
  products,
  onOpenCart,
  onSelectCategory,
}: CategoryRowSectionProps) {
  const rowRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const scrollAmount = direction === 'left' ? -340 : 340;
      rowRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (products.length === 0) return null;

  // Show up to 6 products in the row preview
  const displayProducts = products.slice(0, 6);

  const handleExploreMore = () => {
    if (onSelectCategory) {
      onSelectCategory(category.slug);
    }
  };

  return (
    <section className="space-y-4 pt-2">
      {/* Category Row Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 text-[10px] font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
            <Layers className="w-3 h-3 text-zinc-400" /> {products.length} Items Available
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight mt-1">
            {category.name}
          </h3>
        </div>

        {/* Top Header Explore Button — Only show if > 5 */}
        {products.length > 5 && (
          <button
            onClick={handleExploreMore}
            className="text-xs font-bold text-zinc-900 dark:text-zinc-100 hover:underline flex items-center gap-1 cursor-pointer"
          >
            View All {category.name} <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Horizontal Scroll Row Container with Floating Left & Right Arrows */}
      <div className="relative group/row">
        {/* Left Floating Arrow Button */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => scroll('left')}
          className="absolute -left-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-zinc-950/90 text-white border border-zinc-700/80 shadow-2xl hover:bg-zinc-800 hover:border-zinc-600 transition-all opacity-0 group-hover/row:opacity-100 cursor-pointer backdrop-blur-md"
          aria-label="Scroll left"
        >
          <ChevronLeft className="w-5 h-5" />
        </motion.button>

        {/* Horizontal Scrollable Product Line */}
        <div
          ref={rowRef}
          className="flex gap-5 overflow-x-auto pb-4 pt-1 snap-x scrollbar-thin scrollbar-thumb-zinc-300 dark:scrollbar-thumb-zinc-800 scrollbar-track-transparent"
          style={{ scrollBehavior: 'smooth' }}
        >
          {displayProducts.map((product) => (
            <div key={product.id} className="w-[280px] sm:w-[310px] shrink-0 snap-start">
              <ProductCard product={product} onOpenCart={onOpenCart} />
            </div>
          ))}

          {/* "Explore More Products" End Card Tile — Only shown if category products > 5 */}
          {products.length > 5 && (
            <div className="w-[260px] sm:w-[280px] shrink-0 snap-start">
              <motion.div
                whileHover={{ scale: 1.02, y: -4 }}
                onClick={handleExploreMore}
                className="h-full min-h-[320px] rounded-2xl bg-gradient-to-br from-zinc-800/80 via-zinc-900 to-zinc-950 border border-zinc-700/80 p-6 flex flex-col justify-between items-center text-center cursor-pointer shadow-xl group/endcard"
              >
                <div className="w-14 h-14 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white group-hover/endcard:scale-110 transition-transform mt-6">
                  <ArrowRight className="w-7 h-7" />
                </div>

                <div className="space-y-2 my-auto">
                  <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                    {category.name} Catalog
                  </span>
                  <h4 className="font-extrabold text-lg text-white">
                    Explore All {products.length} Products
                  </h4>
                  <p className="text-xs text-zinc-400">
                    Browse complete hardware line, specifications & pricing.
                  </p>
                </div>

                <div className="w-full py-3 rounded-xl glass-button text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-black/40">
                  Explore Full Range <ArrowRight className="w-4 h-4" />
                </div>
              </motion.div>
            </div>
          )}
        </div>

        {/* Right Floating Arrow Button */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={() => scroll('right')}
          className="absolute -right-3 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full bg-zinc-950/90 text-white border border-zinc-700/80 shadow-2xl hover:bg-red-600 hover:border-red-500 transition-all opacity-0 group-hover/row:opacity-100 cursor-pointer backdrop-blur-md"
          aria-label="Scroll right"
        >
          <ChevronRight className="w-5 h-5" />
        </motion.button>
      </div>
    </section>
  );
}
