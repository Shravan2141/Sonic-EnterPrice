'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Product, Category, CartItem, Coupon } from '@/types';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AmbientBackground } from '@/components/AmbientBackground';
import { ProductCard } from '@/components/ProductCard';
import { CartDrawer } from '@/components/CartDrawer';
import { WishlistDrawer } from '@/components/WishlistDrawer';
import { CheckoutModal } from '@/components/CheckoutModal';
import { MOCK_BRANDS } from '@/lib/db/firestore';
import { ArrowLeft, Layers, Search, Building2, SlidersHorizontal, X, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface HardwareDivisionsClientProps {
  initialProducts: Product[];
  categories: Category[];
}

export default function HardwareDivisionsClient({
  initialProducts,
  categories,
}: HardwareDivisionsClientProps) {
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [selectedCategorySlug, setSelectedCategorySlug] = useState('all');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeCartItems, setActiveCartItems] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | undefined>(undefined);
  const [discountAmount, setDiscountAmount] = useState<number>(0);

  // Extract all registered brands across database and catalog
  const allBrands = useMemo(() => {
    const fromProducts = initialProducts.map((p) => p.brand).filter(Boolean) as string[];
    const fromMock = MOCK_BRANDS.map((b) => b.name);
    let fromStorage: string[] = [];
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('sonic_brands');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            fromStorage = parsed.map((b: { name: string }) => b.name);
          }
        } catch { }
      }
    }
    return Array.from(new Set([...fromMock, ...fromStorage, ...fromProducts])).filter(Boolean);
  }, [initialProducts]);

  // Filter products based on active division filters
  const filteredProducts = useMemo(() => {
    return initialProducts.filter((p) => {
      const matchesCategory = selectedCategorySlug === 'all' || p.categorySlug === selectedCategorySlug;
      const pBrand = (p.brand || '').toLowerCase();
      const sBrand = selectedBrand.toLowerCase();
      const matchesBrand =
        selectedBrand === 'all' ||
        pBrand === sBrand ||
        pBrand.includes(sBrand) ||
        p.name.toLowerCase().includes(sBrand);
      const matchesSearch =
        !searchQuery.trim() ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.brand && p.brand.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesCategory && matchesBrand && matchesSearch;
    });
  }, [initialProducts, selectedCategorySlug, selectedBrand, searchQuery]);

  const handleProceedToCheckout = (items: CartItem[], coupon?: Coupon, discount = 0) => {
    setActiveCartItems(items);
    setAppliedCoupon(coupon);
    setDiscountAmount(discount);
    setCheckoutModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between relative selection:bg-zinc-800 selection:text-white dark:selection:bg-white dark:selection:text-zinc-950">
      {/* Ambient Background */}
      <AmbientBackground />

      {/* Main Top Header Navbar */}
      <Navbar
        onOpenCart={() => setCartDrawerOpen(true)}
        onOpenWishlist={() => setWishlistDrawerOpen(true)}
        onSearchChange={(term) => setSearchQuery(term)}
      />

      {/* Page Main Content Container */}
      <main className="relative z-10 flex-1 w-full max-w-7xl px-4 sm:px-8 mx-auto pt-28 pb-20 space-y-10">
        {/* Breadcrumbs & Navigation Back Link */}
        <div className="flex items-center justify-between text-xs text-zinc-400 border-b border-zinc-200 dark:border-zinc-800/80 pb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-bold text-zinc-900 dark:text-zinc-100 hover:underline transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Storefront Home
          </Link>

          <div className="flex items-center gap-2">
            <span>Home /</span>
            <span className="font-bold text-zinc-900 dark:text-white">Hardware Divisions Catalog</span>
          </div>
        </div>

        {/* Page Hero Header Title */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 text-xs font-bold text-zinc-900 dark:text-zinc-100">
            <Layers className="w-3.5 h-3.5 text-zinc-400" /> Full Hardware Division Directory
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-zinc-900 dark:text-white tracking-tight">
            Enterprise Hardware Divisions
          </h1>

          <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-2xl leading-relaxed">
            Browse complete 100% genuine CCTV surveillance cameras, industrial platform scales, thermal receipt billing printers, and touchless AI facial biometric locks across all active divisions.
          </p>
        </div>

        {/* Filter Bar: Division Tabs + Search + Brand Selector */}
        <div className="p-5 rounded-2xl bg-white/80 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800/80 shadow-md space-y-4 backdrop-blur-xl">
          <div className="flex flex-col md:flex-row items-center gap-4 justify-between">
            {/* Search Field */}
            <div className="relative w-full md:max-w-md">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search across all hardware divisions..."
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl glass-input focus:outline-none"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Brand Filter */}
            <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-none">
              <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400 shrink-0 flex items-center gap-1">
                <Building2 className="w-3.5 h-3.5" /> Brand:
              </span>
              <button
                onClick={() => setSelectedBrand('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${selectedBrand === 'all'
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 font-black shadow-md'
                    : 'bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 text-zinc-700 dark:text-zinc-300'
                  }`}
              >
                All Brands
              </button>
              {allBrands.map((b) => (
                <button
                  key={b}
                  onClick={() => setSelectedBrand(b)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${selectedBrand === b
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 font-black shadow-md'
                      : 'bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 text-zinc-700 dark:text-zinc-300'
                    }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Division Category Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pt-2 pb-1 scrollbar-thin scrollbar-thumb-zinc-300 dark:scrollbar-thumb-zinc-800">
            <button
              onClick={() => setSelectedCategorySlug('all')}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer shrink-0 ${selectedCategorySlug === 'all'
                  ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-md'
                  : 'bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 text-zinc-700 dark:text-zinc-300'
                }`}
            >
              All Divisions ({initialProducts.length})
            </button>

            {categories.map((cat) => {
              const count = initialProducts.filter((p) => p.categorySlug === cat.slug).length;
              const isSelected = selectedCategorySlug === cat.slug;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategorySlug(cat.slug)}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer shrink-0 flex items-center gap-2 ${isSelected
                      ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-md'
                      : 'bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 text-zinc-700 dark:text-zinc-300'
                    }`}
                >
                  <span>{cat.name}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-md text-[10px] ${isSelected
                        ? 'bg-white text-zinc-950 dark:bg-zinc-950 dark:text-white'
                        : 'bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-400'
                      }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Divisions Display Sections */}
        <div className="space-y-12 pt-4">
          {selectedCategorySlug === 'all' && !searchQuery && selectedBrand === 'all' ? (
            // Category by Category Full Display
            categories.map((cat) => {
              const catProds = initialProducts.filter((p) => p.categorySlug === cat.slug);
              if (catProds.length === 0) return null;

              return (
                <section key={cat.id} className="space-y-6">
                  <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
                    <div>
                      <h2 className="text-xl sm:text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
                        {cat.name}
                        <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                          ({catProds.length} Products)
                        </span>
                      </h2>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {cat.description || `Explore certified ${cat.name} hardware line and specifications.`}
                      </p>
                    </div>

                    <button
                      onClick={() => setSelectedCategorySlug(cat.slug)}
                      className="text-xs font-bold text-zinc-900 dark:text-zinc-100 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      Filter {cat.name} <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {catProds.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        onOpenCart={() => setCartDrawerOpen(true)}
                      />
                    ))}
                  </div>
                </section>
              );
            })
          ) : (
            // Filtered Products Grid
            <section className="space-y-6">
              <div className="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400 pb-2 border-b border-zinc-200 dark:border-zinc-800">
                <span>
                  Showing <strong className="text-zinc-900 dark:text-white">{filteredProducts.length}</strong> matching products
                </span>

                {(selectedCategorySlug !== 'all' || selectedBrand !== 'all' || searchQuery) && (
                  <button
                    onClick={() => {
                      setSelectedCategorySlug('all');
                      setSelectedBrand('all');
                      setSearchQuery('');
                    }}
                    className="text-zinc-900 dark:text-zinc-100 font-bold hover:underline cursor-pointer"
                  >
                    Reset Division Filters
                  </button>
                )}
              </div>

              {filteredProducts.length === 0 ? (
                <div className="text-center py-20 space-y-4 bg-white/50 dark:bg-zinc-900/40 rounded-3xl border border-zinc-200 dark:border-zinc-800">
                  <p className="text-sm font-bold text-zinc-600 dark:text-zinc-400">
                    No hardware products found matching your active filters.
                  </p>
                  <button
                    onClick={() => {
                      setSelectedCategorySlug('all');
                      setSelectedBrand('all');
                      setSearchQuery('');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 text-xs font-bold cursor-pointer"
                  >
                    Show Full Division Catalog
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      onOpenCart={() => setCartDrawerOpen(true)}
                    />
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      {/* Wishlist Drawer Slide-over */}
      <WishlistDrawer
        isOpen={wishlistDrawerOpen}
        onClose={() => setWishlistDrawerOpen(false)}
        onOpenCart={() => setCartDrawerOpen(true)}
      />

      {/* Cart Drawer Slide-over */}
      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        onProceedToCheckout={handleProceedToCheckout}
      />

      {/* Razorpay Checkout Modal */}
      <CheckoutModal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        cartItems={activeCartItems}
        appliedCoupon={appliedCoupon}
        discountAmount={discountAmount}
      />

      {/* Global Footer */}
      <Footer />
    </div>
  );
}
