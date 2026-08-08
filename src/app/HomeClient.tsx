'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Product, Category, CartItem, Coupon } from '@/types';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AmbientBackground } from '@/components/AmbientBackground';
import { HeroCarousel } from '@/components/HeroCarousel';
import { FeaturedProducts } from '@/components/FeaturedProducts';
import { CategoryGrid } from '@/components/CategoryGrid';
import { TopSellingProducts } from '@/components/TopSellingProducts';
import { ExploreBanner } from '@/components/ExploreBanner';
import { BrandGrid } from '@/components/BrandGrid';
import { CategoryRowSection } from '@/components/CategoryRowSection';
import { FilterDrawer } from '@/components/FilterDrawer';
import { ProductGrid } from '@/components/ProductGrid';
import { WishlistDrawer } from '@/components/WishlistDrawer';
import { CartDrawer } from '@/components/CartDrawer';
import { CheckoutModal } from '@/components/CheckoutModal';
import { AdSenseBanner } from '@/components/AdSenseBanner';
import { HardwareDivisionModal } from '@/components/HardwareDivisionModal';
import { Truck, Award, ShieldCheck, Zap, SlidersHorizontal, Search, X, Layers, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

interface HomeClientProps {
  initialProducts: Product[];
  categories: Category[];
}

export default function HomeClient({ initialProducts, categories }: HomeClientProps) {
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [wishlistDrawerOpen, setWishlistDrawerOpen] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [hardwareModalOpen, setHardwareModalOpen] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedBrand, setSelectedBrand] = useState('all');
  const [priceRange, setPriceRange] = useState(100000);
  const [sortBy, setSortBy] = useState('featured');
  const [searchQuery, setSearchQuery] = useState('');

  const [activeCartItems, setActiveCartItems] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | undefined>(undefined);
  const [discountAmount, setDiscountAmount] = useState<number>(0);

  const isSearchingOrFiltering =
    searchQuery.trim().length > 0 ||
    selectedCategory !== 'all' ||
    selectedBrand !== 'all' ||
    priceRange < 100000 ||
    sortBy !== 'featured';

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedBrand !== 'all' ? 1 : 0) +
    (priceRange < 100000 ? 1 : 0) +
    (sortBy !== 'featured' ? 1 : 0) +
    (searchQuery.trim().length > 0 ? 1 : 0);

  const filteredProducts = useMemo(() => {
    return initialProducts
      .filter((p) => {
        const matchesCategory = selectedCategory === 'all' || p.categorySlug === selectedCategory;
        const matchesBrand =
          selectedBrand === 'all' || (p.brand && p.brand.toLowerCase() === selectedBrand.toLowerCase());
        const matchesPrice = p.price <= priceRange;

        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !q ||
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.brand && p.brand.toLowerCase().includes(q)) ||
          p.tags.some((t) => t.toLowerCase().includes(q));

        return matchesCategory && matchesBrand && matchesPrice && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        return (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
      });
  }, [initialProducts, selectedCategory, selectedBrand, priceRange, sortBy, searchQuery]);

  const resetAllFilters = () => {
    setSelectedCategory('all');
    setSelectedBrand('all');
    setPriceRange(100000);
    setSortBy('featured');
    setSearchQuery('');
  };

  const handleSelectCategory = (slug: string) => {
    setSelectedCategory(slug);
    const catalogEl = document.getElementById('catalog') || document.getElementById(`category-${slug}`);
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectBrand = (brandName: string) => {
    setSelectedBrand(brandName);
    const catalogEl = document.getElementById('catalog');
    if (catalogEl) {
      catalogEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleProceedToCheckout = (items: CartItem[], coupon?: Coupon, discount = 0) => {
    setActiveCartItems(items);
    setAppliedCoupon(coupon);
    setDiscountAmount(discount);
    setCheckoutModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between relative selection:bg-red-500/30 selection:text-white">
      {/* Ambient Background */}
      <AmbientBackground />

      {/* Main Top Header Navbar */}
      <Navbar
        onOpenCart={() => setCartDrawerOpen(true)}
        onOpenWishlist={() => setWishlistDrawerOpen(true)}
        onSearchChange={(term) => setSearchQuery(term)}
      />

      {/* Page Main Content Container — Full Screen Fluid Width */}
      <main className="relative z-10 flex-1 w-full px-4 sm:px-8 lg:px-12 xl:px-16 mx-auto pt-24 pb-16 space-y-16">
        {/* Amazon / Flipkart Style Search & Filter Results View */}
        {isSearchingOrFiltering ? (
          <section className="space-y-6 pt-4 min-h-[60vh]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Search className="w-5 h-5 text-red-500" />
                  <h2 className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                    {searchQuery ? `Search results for "${searchQuery}"` : 'Filtered Hardware Catalog'}
                  </h2>
                </div>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  Showing <strong className="text-zinc-900 dark:text-white font-bold">{filteredProducts.length}</strong> matching products
                </p>
              </div>

              {/* Filter & Sort Controls Bar */}
              <div className="flex items-center gap-3">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setFilterDrawerOpen(true)}
                  className="relative flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 text-white text-xs font-bold shadow-md shadow-red-600/30 hover:bg-red-500 transition-colors cursor-pointer"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  <span>Filter Options</span>
                  {activeFilterCount > 0 && (
                    <span className="ml-1 w-5 h-5 text-[10px] font-extrabold bg-white text-red-600 rounded-full flex items-center justify-center shadow-sm">
                      {activeFilterCount}
                    </span>
                  )}
                </motion.button>

                <button
                  onClick={resetAllFilters}
                  className="px-3 py-2.5 rounded-xl border border-zinc-200 dark:border-zinc-800 text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 flex items-center gap-1.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Clear Search & Filters
                </button>
              </div>
            </div>

            {/* Filtered Products Grid */}
            <ProductGrid
              products={filteredProducts}
              onOpenCart={() => setCartDrawerOpen(true)}
            />
          </section>
        ) : (
          /* Normal Storefront View */
          <>
            {/* 1. Hero Banner Carousel */}
            <section className="pt-2">
              <HeroCarousel />
            </section>

            {/* Value Proposition Highlights Bar */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl bg-white/70 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 shadow-sm backdrop-blur-md flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 flex items-center justify-center text-zinc-900 dark:text-zinc-100 shrink-0">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Free All-India Shipping</h4>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Insured express delivery</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/70 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 shadow-sm backdrop-blur-md flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 flex items-center justify-center text-zinc-900 dark:text-zinc-100 shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white">3-Year Official Warranty</h4>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Full replacement cover</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/70 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 shadow-sm backdrop-blur-md flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 flex items-center justify-center text-zinc-900 dark:text-zinc-100 shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Bank-Grade 256-Bit SSL</h4>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Secure UPI & Card payments</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white/70 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 shadow-sm backdrop-blur-md flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 flex items-center justify-center text-zinc-900 dark:text-zinc-100 shrink-0">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-zinc-900 dark:text-white">30-Day Guarantee</h4>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Hassle-free return policy</p>
                </div>
              </div>
            </section>

            {/* 2. Featured Equipment Showcase */}
            <FeaturedProducts
              products={initialProducts}
              onOpenCart={() => setCartDrawerOpen(true)}
            />

            {/* 3. Hardware Categories Collage Grid */}
            <CategoryGrid
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={handleSelectCategory}
            />

            {/* 4. Authorized Manufacturers & Brands Grid */}
            <BrandGrid
              products={initialProducts}
              selectedBrand={selectedBrand}
              onSelectBrand={handleSelectBrand}
            />

            {/* 5. Bestselling Products Section */}
            <TopSellingProducts
              products={initialProducts}
              onOpenCart={() => setCartDrawerOpen(true)}
            />

            {/* 6. Enterprise Hardware Capabilities Banner */}
            <ExploreBanner />

            {/* 7. Hardware Divisions Catalog (Gated to Max 4 Categories on Homepage) */}
            <section id="catalog" className="space-y-12 pt-4">
              <div className="border-b border-zinc-200 dark:border-zinc-800 pb-4">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 dark:text-white tracking-tight">
                  Explore Hardware Divisions
                </h2>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                  Showing top {Math.min(4, categories.length)} hardware categories.
                </p>
              </div>

              {categories.slice(0, 4).map((cat, idx) => {
                const catProducts = initialProducts.filter((p) => p.categorySlug === cat.slug);
                return (
                  <React.Fragment key={cat.id}>
                    <div id={`category-${cat.slug}`} className="scroll-mt-24">
                      <CategoryRowSection
                        category={cat}
                        products={catProducts}
                        onOpenCart={() => setCartDrawerOpen(true)}
                        onSelectCategory={handleSelectCategory}
                      />
                    </div>
                    {/* Google AdSense Revenue Placement between Category 2 & 3 */}
                    {idx === 1 && <AdSenseBanner />}
                  </React.Fragment>
                );
              })}

              {/* Full Division Page Link Button below 4th category */}
              {categories.length > 4 && (
                <div className="pt-6 text-center">
                  <Link href="/hardware-divisions">
                    <motion.div
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.96 }}
                      className="w-full sm:w-auto px-8 py-4 rounded-2xl glass-button text-sm font-extrabold inline-flex items-center justify-center gap-3 shadow-xl shadow-black/30 mx-auto cursor-pointer"
                    >
                      <Layers className="w-5 h-5" />
                      Explore Full Hardware Division ({categories.length} Divisions Catalog Page)
                      <ArrowRight className="w-4 h-4" />
                    </motion.div>
                  </Link>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* Hardware Division Full Panel Modal */}
      <HardwareDivisionModal
        isOpen={hardwareModalOpen}
        onClose={() => setHardwareModalOpen(false)}
        categories={categories}
        products={initialProducts}
        onOpenCart={() => setCartDrawerOpen(true)}
      />

      {/* Filter Drawer Modal Panel */}
      <FilterDrawer
        isOpen={filterDrawerOpen}
        onClose={() => setFilterDrawerOpen(false)}
        categories={categories}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        selectedBrand={selectedBrand}
        onSelectBrand={setSelectedBrand}
        priceRange={priceRange}
        onPriceChange={setPriceRange}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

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
