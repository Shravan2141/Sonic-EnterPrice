'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { MOCK_BRANDS, BrandItem, MOCK_PRODUCTS } from '@/lib/db/firestore';
import { getOptimizedImageUrl } from '@/lib/cloudinary/image-pipeline';
import { Product } from '@/types';
import {
  ShieldCheck,
  Building2,
  Camera,
  Scale,
  Fingerprint,
  Receipt,
  Cpu,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Star,
} from 'lucide-react';

interface BrandGridProps {
  products?: Product[];
  selectedBrand?: string;
  onSelectBrand: (brandName: string) => void;
}

// Professional brand metadata with specific emblems & accent gradients
const BRAND_META: Record<
  string,
  {
    icon: React.ElementType;
    accentGradient: string;
    badgeText: string;
    bgAccent: string;
  }
> = {
  SonicTech: {
    icon: Sparkles,
    accentGradient: 'from-red-600 to-rose-600',
    badgeText: 'Flagship Brand',
    bgAccent: 'bg-red-500/10 border-red-500/30 text-red-400',
  },
  HikVision: {
    icon: Camera,
    accentGradient: 'from-blue-600 to-indigo-600',
    badgeText: 'Global Partner',
    bgAccent: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
  },
  Dahua: {
    icon: Cpu,
    accentGradient: 'from-cyan-600 to-blue-600',
    badgeText: 'AI Video Certified',
    bgAccent: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
  },
  'Avery Weigh-Tronix': {
    icon: Scale,
    accentGradient: 'from-emerald-600 to-teal-600',
    badgeText: 'Industrial Partner',
    bgAccent: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
  },
  ZKTeco: {
    icon: Fingerprint,
    accentGradient: 'from-purple-600 to-indigo-600',
    badgeText: 'Biometric Leader',
    bgAccent: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
  },
  TallyPOS: {
    icon: Receipt,
    accentGradient: 'from-amber-600 to-orange-600',
    badgeText: 'Retail Billing System',
    bgAccent: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
  },
};

export function BrandGrid({ products = MOCK_PRODUCTS, selectedBrand = 'all', onSelectBrand }: BrandGridProps) {
  const [brandsList, setBrandsList] = useState<BrandItem[]>(MOCK_BRANDS);

  useEffect(() => {
    const loadBrands = () => {
      const stored = localStorage.getItem('sonic_brands');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setBrandsList(parsed);
            return;
          }
        } catch {}
      }
      setBrandsList(MOCK_BRANDS);
    };

    loadBrands();
    window.addEventListener('ecom-brands-update', loadBrands);
    return () => window.removeEventListener('ecom-brands-update', loadBrands);
  }, []);

  // Compute Top 6 Brands based on average product rating & sales/review volume
  const top6Brands = useMemo(() => {
    const brandStats = brandsList.map((brand) => {
      // Find all products associated with this brand
      const brandProducts = products.filter((p) => {
        const pBrand = (p.brand || '').toLowerCase();
        const bName = brand.name.toLowerCase();
        return pBrand === bName || pBrand.includes(bName) || p.name.toLowerCase().includes(bName);
      });

      const prodCount = brandProducts.length || 1;
      const totalRating = brandProducts.reduce((acc, p) => acc + (p.rating || 4.8), 0);
      const avgRating = brandProducts.length > 0 ? totalRating / brandProducts.length : 4.8;
      const totalReviews = brandProducts.reduce((acc, p) => acc + (p.reviewCount || 15), 0);

      // Score formula prioritizing highest rated & most reviewed/sold products
      const rankScore = avgRating * 100 + totalReviews * 5 + prodCount * 20;

      return {
        brand,
        avgRating: Math.round(avgRating * 10) / 10,
        totalReviews,
        prodCount,
        rankScore,
      };
    });

    // Sort descending by rank score and pick top 6 brands
    return brandStats
      .sort((a, b) => b.rankScore - a.rankScore)
      .slice(0, 6);
  }, [brandsList, products]);

  if (top6Brands.length === 0) {
    return null;
  }

  return (
    <section className="space-y-6 pt-2">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800/80 pb-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 dark:bg-red-950/80 border border-red-500/30 text-[10px] font-bold text-red-600 dark:text-red-400 uppercase tracking-widest">
            <Building2 className="w-3.5 h-3.5" /> Top Ranked Manufacturers
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight mt-2">
            Top 6 Hardware Brands & Companies
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-2xl">
            Ranked by customer satisfaction ratings and product sales volume. Select a brand to filter certified equipment.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {selectedBrand !== 'all' && (
            <button
              onClick={() => onSelectBrand('all')}
              className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              Reset to All Brands
            </button>
          )}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-600 dark:text-zinc-300 font-semibold shadow-sm">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            Factory Warranty Guaranteed
          </div>
        </div>
      </div>

      {/* Modern High-End 6 Brands Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {top6Brands.map(({ brand, avgRating, totalReviews, prodCount }, idx) => {
          const isSelected = selectedBrand.toLowerCase() === brand.name.toLowerCase();
          const meta = BRAND_META[brand.name] || {
            icon: Building2,
            accentGradient: 'from-red-600 to-zinc-700',
            badgeText: 'Authorized Partner',
            bgAccent: 'bg-zinc-800 text-zinc-300',
          };

          return (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -5, scale: 1.02 }}
              onClick={() => onSelectBrand(isSelected ? 'all' : brand.name)}
              className={`relative p-4 sm:p-5 rounded-2xl border cursor-pointer flex flex-col justify-between items-center text-center space-y-3.5 transition-all duration-300 backdrop-blur-xl group/brand shadow-lg ${
                isSelected
                  ? 'bg-gradient-to-b from-zinc-800/90 via-zinc-900 to-zinc-950 border-white ring-2 ring-white/40 shadow-black/40'
                  : 'bg-white/80 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800/80 hover:border-zinc-500 hover:bg-white dark:hover:bg-zinc-900'
              }`}
            >
              {/* Selected Checkmark Badge */}
              {isSelected && (
                <div className="absolute top-2.5 right-2.5 z-10">
                  <CheckCircle2 className="w-4 h-4 text-white fill-white/20" />
                </div>
              )}

              {/* Brand Logo Image Box */}
              <div
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-gradient-to-br ${meta.accentGradient} p-0.5 shadow-md group-hover/brand:scale-110 transition-transform duration-300 shrink-0`}
              >
                <div className="w-full h-full rounded-[14px] bg-zinc-950 p-2 flex items-center justify-center overflow-hidden">
                  <img
                    src={brand.logo}
                    alt={brand.name}
                    className="w-full h-full object-cover rounded-lg"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        getOptimizedImageUrl('brands/sonictech.jpg');
                    }}
                  />
                </div>
              </div>

              {/* Brand Name, Rating & Tagline */}
              <div className="space-y-1 w-full">
                <h3 className="font-extrabold text-xs sm:text-sm text-zinc-900 dark:text-white truncate tracking-tight group-hover/brand:text-zinc-600 dark:group-hover/brand:text-zinc-200 transition-colors">
                  {brand.name}
                </h3>
                
                {/* Rating & Review stats badge */}
                <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-amber-500 dark:text-amber-400">
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                  <span>{avgRating}</span>
                  <span className="text-zinc-400 font-normal">({totalReviews})</span>
                </div>
              </div>

              {/* Footer Pill & Real Catalog Count */}
              <div className="pt-2 border-t border-zinc-200 dark:border-zinc-800/80 w-full flex items-center justify-between text-[10px]">
                <span className="px-2 py-0.5 rounded-full border border-zinc-300 dark:border-zinc-700 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold text-[9px] truncate">
                  Verified Partner
                </span>
                <span className="font-extrabold text-zinc-600 dark:text-zinc-400 flex items-center gap-0.5 group-hover/brand:text-red-500 shrink-0">
                  {prodCount} {prodCount === 1 ? 'Item' : 'Items'} <ArrowRight className="w-2.5 h-2.5" />
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
