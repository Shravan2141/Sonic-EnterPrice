'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Layers, Search, Building2, ShoppingCart, ArrowRight, Check, Sparkles, Filter } from 'lucide-react';
import { Category, Product } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { addToCartStorage } from '@/lib/cart/indexeddb-cart';
import { CloudinaryImage } from './CloudinaryImage';
import { ProductCard } from './ProductCard';

interface HardwareDivisionModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
  products: Product[];
  onOpenCart: () => void;
}

export function HardwareDivisionModal({
  isOpen,
  onClose,
  categories,
  products,
  onOpenCart,
}: HardwareDivisionModalProps) {
  const [selectedCategorySlug, setSelectedCategorySlug] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');

  // Extract all unique active brands
  const allBrands = Array.from(new Set(products.map((p) => p.brand || 'SonicTech'))).filter(Boolean);

  // Filter products based on active modal filters
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategorySlug === 'all' || p.categorySlug === selectedCategorySlug;
    const matchesBrand = selectedBrand === 'all' || p.brand === selectedBrand;
    const matchesSearch =
      !searchQuery ||
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.brand && p.brand.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesBrand && matchesSearch;
  });

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[220] flex items-center justify-center p-2 sm:p-6 bg-black/85 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="relative w-full max-w-7xl h-[92vh] bg-zinc-950 dark:bg-zinc-950 border border-zinc-800 rounded-3xl p-4 sm:p-8 shadow-2xl flex flex-col overflow-hidden text-white"
        >
          {/* Top Modal Header */}
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800 shrink-0 gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-zinc-900 border border-zinc-700 flex items-center justify-center text-white shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
                  Full Hardware Division Catalog
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/10 border border-white/20 text-zinc-300">
                    {categories.length} Divisions • {products.length} Items
                  </span>
                </h2>
                <p className="text-xs text-zinc-400">
                  Explore complete industrial supply lines, technical specifications & pricing across all divisions.
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2.5 rounded-2xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-600 transition-colors cursor-pointer shrink-0"
              aria-label="Close division panel"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Controls Bar: Search + Division Tabs + Brand Filter */}
          <div className="py-4 space-y-3 border-b border-zinc-800/80 shrink-0">
            <div className="flex flex-col md:flex-row items-center gap-3 justify-between">
              {/* Search Bar */}
              <div className="relative w-full md:max-w-md">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search inside all hardware divisions..."
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-500 focus:outline-none focus:border-white/40"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Brand Selector */}
              <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-none">
                <span className="text-xs font-bold text-zinc-400 shrink-0 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5" /> Brand:
                </span>
                <button
                  onClick={() => setSelectedBrand('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                    selectedBrand === 'all'
                      ? 'bg-white text-zinc-950 font-black shadow-md'
                      : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
                  }`}
                >
                  All Brands
                </button>
                {allBrands.map((b) => (
                  <button
                    key={b}
                    onClick={() => setSelectedBrand(b)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                      selectedBrand === b
                        ? 'bg-white text-zinc-950 font-black shadow-md'
                        : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>
            </div>

            {/* Division Category Tabs */}
            <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-1 scrollbar-thin scrollbar-thumb-zinc-800">
              <button
                onClick={() => setSelectedCategorySlug('all')}
                className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer shrink-0 ${
                  selectedCategorySlug === 'all'
                    ? 'bg-white text-zinc-950 shadow-md'
                    : 'bg-zinc-900/80 border border-zinc-800 text-zinc-400 hover:text-white'
                }`}
              >
                All Divisions ({products.length})
              </button>
              {categories.map((cat) => {
                const count = products.filter((p) => p.categorySlug === cat.slug).length;
                const isSelected = selectedCategorySlug === cat.slug;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategorySlug(cat.slug)}
                    className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer shrink-0 flex items-center gap-2 ${
                      isSelected
                        ? 'bg-white text-zinc-950 shadow-md'
                        : 'bg-zinc-900/80 border border-zinc-800 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[10px] ${
                        isSelected ? 'bg-zinc-950 text-white' : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Division Content Scrollable View */}
          <div className="flex-1 overflow-y-auto py-6 space-y-10 pr-1 scrollbar-thin scrollbar-thumb-zinc-800">
            {selectedCategorySlug === 'all' && !searchQuery && selectedBrand === 'all' ? (
              // Display Category by Category Sections
              categories.map((cat) => {
                const catProds = products.filter((p) => p.categorySlug === cat.slug);
                if (catProds.length === 0) return null;

                return (
                  <div key={cat.id} className="space-y-4">
                    <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white font-bold text-xs">
                          {cat.name.charAt(0)}
                        </div>
                        <div>
                          <h3 className="text-lg font-extrabold text-white">{cat.name}</h3>
                          <p className="text-[11px] text-zinc-400">{cat.description || `${catProds.length} Certified Products Available`}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedCategorySlug(cat.slug)}
                        className="text-xs font-bold text-zinc-300 hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        Filter Division ({catProds.length}) <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                      {catProds.map((p) => (
                        <ProductCard key={p.id} product={p} onOpenCart={onOpenCart} />
                      ))}
                    </div>
                  </div>
                );
              })
            ) : (
              // Filtered Product Grid View
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-zinc-400 pb-2">
                  <span>
                    Showing <strong>{filteredProducts.length}</strong> products matching filters
                  </span>
                  {(selectedCategorySlug !== 'all' || selectedBrand !== 'all' || searchQuery) && (
                    <button
                      onClick={() => {
                        setSelectedCategorySlug('all');
                        setSelectedBrand('all');
                        setSearchQuery('');
                      }}
                      className="text-zinc-300 hover:text-white underline cursor-pointer"
                    >
                      Reset Division Filters
                    </button>
                  )}
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="text-center py-16 space-y-3 bg-zinc-900/40 rounded-2xl border border-zinc-800">
                    <p className="text-sm font-bold text-zinc-400">No products found matching active division filters.</p>
                    <button
                      onClick={() => {
                        setSelectedCategorySlug('all');
                        setSelectedBrand('all');
                        setSearchQuery('');
                      }}
                      className="px-4 py-2 rounded-xl bg-white text-zinc-950 text-xs font-bold cursor-pointer"
                    >
                      Show All Division Products
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                    {filteredProducts.map((p) => (
                      <ProductCard key={p.id} product={p} onOpenCart={onOpenCart} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
