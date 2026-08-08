'use client';

import React from 'react';
import { SlidersHorizontal, ShieldCheck } from 'lucide-react';
import { Category } from '@/types';

interface ProductFiltersProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
  priceRange: number;
  onPriceChange: (val: number) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
}

export function ProductFilters({
  categories,
  selectedCategory,
  onSelectCategory,
  priceRange,
  onPriceChange,
  sortBy,
  onSortChange,
}: ProductFiltersProps) {
  return (
    <div className="glass-card p-5 border border-zinc-200 dark:border-white/10 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-xs text-zinc-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-red-500" />
          Filter Catalog
        </h3>
        {selectedCategory !== 'all' && (
          <button
            onClick={() => onSelectCategory('all')}
            className="text-xs text-red-600 dark:text-red-400 hover:underline font-semibold cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>

      {/* Category Buttons */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">Category</label>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onSelectCategory('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                : 'bg-zinc-100 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800'
            }`}
          >
            All Items
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.slug)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                selectedCategory === cat.slug
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                  : 'bg-zinc-100 dark:bg-zinc-900/60 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-800'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Price Filter Slider */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs">
          <label className="font-semibold text-zinc-700 dark:text-zinc-300">Maximum Price</label>
          <span className="text-red-600 dark:text-red-400 font-bold">₹{priceRange.toLocaleString('en-IN')}</span>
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
      </div>

      {/* Sorting Dropdown */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 block">Sort By</label>
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full glass-input px-3 py-2 text-xs rounded-xl focus:outline-none"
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
            Highest Rated
          </option>
        </select>
      </div>

      <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800/80 flex items-center gap-2 text-[11px] text-zinc-600 dark:text-zinc-400">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
        Official Manufacturer Direct Guarantee
      </div>
    </div>
  );
}
