'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, X, RotateCcw, ShieldCheck, Check, Building2 } from 'lucide-react';
import { Category } from '@/types';
import { MOCK_BRANDS } from '@/lib/db/firestore';

interface FilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
  selectedBrand?: string;
  onSelectBrand?: (brand: string) => void;
  priceRange: number;
  onPriceChange: (val: number) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
}

export function FilterDrawer({
  isOpen,
  onClose,
  categories,
  selectedCategory,
  onSelectCategory,
  selectedBrand = 'all',
  onSelectBrand,
  priceRange,
  onPriceChange,
  sortBy,
  onSortChange,
}: FilterDrawerProps) {
  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedBrand !== 'all' ? 1 : 0) +
    (priceRange < 100000 ? 1 : 0) +
    (sortBy !== 'featured' ? 1 : 0);

  const handleReset = () => {
    onSelectCategory('all');
    if (onSelectBrand) onSelectBrand('all');
    onPriceChange(100000);
    onSortChange('featured');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Slide-over Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md glass-drawer z-50 flex flex-col justify-between shadow-2xl overflow-y-auto"
          >
            {/* Drawer Header */}
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-red-500/10 dark:bg-red-950/80 border border-red-500/30 flex items-center justify-center text-red-600 dark:text-red-400">
                  <SlidersHorizontal className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-bold text-base text-zinc-900 dark:text-white">Filter & Sort Catalog</h2>
                  {activeFilterCount > 0 && (
                    <span className="text-[10px] text-red-600 dark:text-red-400 font-semibold">
                      {activeFilterCount} active filter{activeFilterCount > 1 ? 's' : ''} applied
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {activeFilterCount > 0 && (
                  <button
                    onClick={handleReset}
                    className="text-xs text-zinc-500 hover:text-red-600 dark:hover:text-red-400 flex items-center gap-1 font-semibold cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer"
                  aria-label="Close filters"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Drawer Body Options */}
            <div className="p-6 space-y-6 flex-1 overflow-y-auto">
              {/* Category Filter */}
              <div className="space-y-3">
                <label className="text-xs font-extrabold uppercase tracking-wider text-zinc-900 dark:text-zinc-200 block">
                  Product Category
                </label>
                <div className="flex flex-col gap-1.5">
                  <button
                    onClick={() => onSelectCategory('all')}
                    className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                      selectedCategory === 'all'
                        ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                        : 'bg-zinc-100 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800'
                    }`}
                  >
                    <span>All Categories</span>
                    {selectedCategory === 'all' && <Check className="w-4 h-4" />}
                  </button>

                  {categories.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => onSelectCategory(cat.slug)}
                      className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between transition-all cursor-pointer ${
                        selectedCategory === cat.slug
                          ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                          : 'bg-zinc-100 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800'
                      }`}
                    >
                      <span>{cat.name}</span>
                      <span className="text-[10px] font-bold opacity-80">({cat.itemCount})</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Manufacturer / Brand Filter */}
              {onSelectBrand && (
                <div className="space-y-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                  <label className="text-xs font-extrabold uppercase tracking-wider text-zinc-900 dark:text-zinc-200 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-red-500" /> Manufacturer / Brand
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => onSelectBrand('all')}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                        selectedBrand === 'all'
                          ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                          : 'bg-zinc-100 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800'
                      }`}
                    >
                      All Brands
                    </button>
                    {MOCK_BRANDS.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => onSelectBrand(b.name)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                          selectedBrand === b.name
                            ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                            : 'bg-zinc-100 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800'
                        }`}
                      >
                        {b.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Price Filter Slider */}
              <div className="space-y-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-extrabold uppercase tracking-wider text-zinc-900 dark:text-zinc-200 block">
                    Maximum Budget
                  </label>
                  <span className="text-red-600 dark:text-red-400 font-bold text-sm">
                    ₹{priceRange.toLocaleString('en-IN')}
                  </span>
                </div>
                <input
                  type="range"
                  min={5000}
                  max={100000}
                  step={5000}
                  value={priceRange}
                  onChange={(e) => onPriceChange(Number(e.target.value))}
                  className="w-full accent-red-600 bg-zinc-200 dark:bg-zinc-900 rounded-lg cursor-pointer h-2"
                />
                <div className="flex justify-between text-[10px] text-zinc-400 font-mono">
                  <span>₹5,000</span>
                  <span>₹100,000</span>
                </div>
              </div>

              {/* Sorting Order */}
              <div className="space-y-3 pt-4 border-t border-zinc-200 dark:border-zinc-800">
                <label className="text-xs font-extrabold uppercase tracking-wider text-zinc-900 dark:text-zinc-200 block">
                  Sort Order
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value)}
                  className="w-full glass-input px-3.5 py-2.5 text-xs rounded-xl focus:outline-none"
                >
                  <option value="featured" className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-200">
                    Featured & Bestsellers
                  </option>
                  <option value="price-low" className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-200">
                    Price: Low to High
                  </option>
                  <option value="price-high" className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-200">
                    Price: High to Low
                  </option>
                  <option value="rating" className="bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-200">
                    Highest Customer Rating
                  </option>
                </select>
              </div>
            </div>

            {/* Footer CTA */}
            <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/80 space-y-3">
              <div className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                Official Sonic Enterprise Certified Stock
              </div>
              <button
                onClick={onClose}
                className="w-full py-3 rounded-xl glass-button text-xs font-bold cursor-pointer"
              >
                Apply Filters & View Results
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
