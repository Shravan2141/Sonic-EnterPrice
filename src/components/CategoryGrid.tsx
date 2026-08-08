'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Category } from '@/types';
import { ArrowUpRight, Sparkles, Layers } from 'lucide-react';
import { getOptimizedImageUrl } from '@/lib/cloudinary/image-pipeline';

interface CategoryGridProps {
  categories: Category[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
}

export function CategoryGrid({ categories: initialCategories, selectedCategory, onSelectCategory }: CategoryGridProps) {
  const [activeCategories, setActiveCategories] = React.useState<Category[]>(initialCategories);

  React.useEffect(() => {
    const loadCategories = () => {
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('sonic_categories');
        if (stored) {
          try {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) {
              setActiveCategories(parsed);
              return;
            }
          } catch {}
        }
      }
      setActiveCategories(initialCategories);
    };

    loadCategories();
    window.addEventListener('ecom-categories-update', loadCategories);
    return () => window.removeEventListener('ecom-categories-update', loadCategories);
  }, [initialCategories]);

  const displayCategories = activeCategories.slice(0, 5);

  if (displayCategories.length === 0) {
    return null;
  }

  const handleClick = (slug: string) => {
    onSelectCategory(slug);
    setTimeout(() => {
      const targetEl = document.getElementById(`category-${slug}`) || document.getElementById('catalog');
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
    }, 50);
  };

  // Collage grid span configuration per index
  const COLLAGE_SPANS = [
    'md:col-span-2 md:row-span-2 min-h-[340px] sm:min-h-[380px]', // Card 1: Large Featured Hero
    'md:col-span-1 md:row-span-2 min-h-[340px] sm:min-h-[380px]', // Card 2: Tall Vertical Accent
    'md:col-span-1 md:row-span-1 min-h-[180px] sm:min-h-[200px]', // Card 3: Compact Box
    'md:col-span-1 md:row-span-1 min-h-[180px] sm:min-h-[200px]', // Card 4: Compact Box
    'md:col-span-1 md:row-span-1 min-h-[180px] sm:min-h-[200px]', // Card 5: Compact Box
  ];

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 dark:bg-red-950/80 border border-red-500/30 text-[11px] font-bold text-red-600 dark:text-red-400 uppercase tracking-widest">
            <Layers className="w-3.5 h-3.5" /> Hardware Divisions
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight mt-2">
            Top Product Categories
          </h2>
        </div>
        <button
          onClick={() => handleClick('all')}
          className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
        >
          View All Categories <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* Modern Asymmetric Collage Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {displayCategories.map((cat, idx) => {
          const isSelected = selectedCategory === cat.slug;
          const spanClass = COLLAGE_SPANS[idx] || 'md:col-span-1 md:row-span-1 min-h-[200px]';

          return (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              whileHover={{ scale: 1.015, y: -4 }}
              onClick={() => handleClick(cat.slug)}
              className={`group relative overflow-hidden rounded-3xl border cursor-pointer flex flex-col justify-end p-6 transition-all shadow-xl bg-zinc-900 ${spanClass} ${
                isSelected
                  ? 'border-red-500 ring-2 ring-red-500/50 shadow-2xl shadow-red-500/20'
                  : 'border-zinc-200 dark:border-zinc-800/80 hover:border-red-500/50'
              }`}
            >
              {/* Background Image */}
              <img
                src={cat.imageUrl}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = getOptimizedImageUrl('categories/cctv.jpg');
                }}
              />

              {/* Multi-stage Dark Gradient Vignette Overlay for Crisp White Text Readability */}
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-transparent transition-opacity duration-300 group-hover:from-zinc-950/95" />

              {/* Top Badge Overlay */}
              <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-full bg-red-600 text-white shadow-lg shadow-red-600/40">
                  <Sparkles className="w-2.5 h-2.5" /> {cat.itemCount} Items
                </span>
              </div>

              {/* Content Overlay */}
              <div className="relative z-10 space-y-1.5 pt-10">
                <h3
                  className={`font-black text-white leading-tight group-hover:text-red-400 transition-colors drop-shadow-md ${
                    idx === 0 ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
                  }`}
                >
                  {cat.name}
                </h3>
                <p
                  className={`text-zinc-300 line-clamp-2 leading-relaxed opacity-85 group-hover:opacity-100 ${
                    idx === 0 ? 'text-xs sm:text-sm max-w-md' : 'text-[11px]'
                  }`}
                >
                  {cat.description}
                </p>
                <div className="pt-2 flex items-center text-xs font-bold text-red-400 group-hover:translate-x-1 transition-transform">
                  Explore Category <ArrowUpRight className="w-4 h-4 ml-1" />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
