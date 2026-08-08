'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Product, Category, CartItem } from '@/types/store.types';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AmbientBackground } from '@/components/AmbientBackground';
import { GlassCard } from '@/components/ui/glass-card';
import { CloudinaryImage } from '@/components/CloudinaryImage';
import { getOptimizedImageUrl } from '@/lib/cloudinary/image-pipeline';
import { CartDrawer } from '@/components/CartDrawer';
import { CheckoutModal } from '@/components/CheckoutModal';
import { formatCurrency } from '@/lib/utils';
import { addToCartStorage } from '@/lib/cart/indexeddb-cart';
import { Sparkles, ArrowUpRight, Zap, ShieldCheck, ShoppingBag, Star, Check, Truck, Award } from 'lucide-react';

interface ShopBentoClientProps {
  products: Product[];
  categories: Category[];
}

export default function ShopBentoClient({ products, categories }: ShopBentoClientProps) {
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [activeCartItems, setActiveCartItems] = useState<CartItem[]>([]);
  const [addedId, setAddedId] = useState<string | null>(null);

  const featuredHero = products[0];
  const bentoItems = products.slice(1);

  const handleQuickAdd = async (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await addToCartStorage(product, 1);
    setAddedId(product.id);
    setTimeout(() => setAddedId(null), 1800);
    setCartDrawerOpen(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between relative selection:bg-red-500/30 selection:text-white">
      <AmbientBackground />

      <Navbar onOpenCart={() => setCartDrawerOpen(true)} />

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-16">
        {/* Editorial Asymmetric Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 pb-6 border-b border-zinc-800">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/80 border border-red-500/40 text-xs font-semibold text-red-400">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              Security & Industrial Systems 2026
            </div>
            <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-foreground leading-[1.08]">
              SONIC<span className="text-red-500">.</span>ENTERPRISE <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-rose-400 to-amber-400 font-light">
                CCTV & Weighing Systems
              </span>
            </h1>
          </div>

          <div className="text-left md:text-right space-y-1 text-xs text-zinc-400 font-medium">
            <p className="text-red-400 font-bold flex items-center gap-1.5 justify-start md:justify-end">
              <Truck className="w-3.5 h-3.5" /> Free Express Delivery India
            </p>
            <p>2-Year Official Replacement Guarantee</p>
            <p className="text-emerald-400 font-semibold flex items-center gap-1 justify-start md:justify-end">
              <ShieldCheck className="w-3.5 h-3.5" /> Encrypted Razorpay Checkout
            </p>
          </div>
        </div>

        {/* Dynamic Bento Box Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Bento Item 1: Massive Featured Hero (col-span-2 row-span-2) */}
          {featuredHero && (
            <div className="md:col-span-2 md:row-span-2">
              <GlassCard className="h-full p-8 flex flex-col justify-between group cursor-pointer border-red-500/20">
                <Link href={`/products/${featuredHero.slug}`} className="block space-y-6">
                  <div className="flex justify-between items-start">
                    <span className="px-3.5 py-1 text-xs font-bold uppercase tracking-wider bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-full shadow-lg">
                      Flagship Spotlight
                    </span>
                    <span className="p-2 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 group-hover:text-white group-hover:border-red-500 transition-colors">
                      <ArrowUpRight className="w-5 h-5" />
                    </span>
                  </div>

                  <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-zinc-950 relative border border-white/10">
                    <CloudinaryImage
                      r2KeyOrUrl={featuredHero.images[0]?.cloudinaryUrl || featuredHero.images[0]?.r2Key}
                      alt={featuredHero.name}
                      width={1200}
                      height={700}
                      priority
                      className="group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center text-amber-400">
                        <Star className="w-4 h-4 fill-amber-400" />
                      </div>
                      <span className="text-sm font-bold text-zinc-200">{featuredHero.rating}</span>
                      <span className="text-xs text-zinc-400 font-mono">({featuredHero.reviewCount} Verified Customer Reviews)</span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground group-hover:text-red-400 transition-colors">
                      {featuredHero.name}
                    </h2>
                    <p className="text-xs text-zinc-300 line-clamp-2 leading-relaxed">
                      {featuredHero.description}
                    </p>
                  </div>
                </Link>

                <div className="flex justify-between items-center pt-4 mt-6 border-t border-zinc-800">
                  <span className="text-2xl font-black text-foreground">
                    {formatCurrency(featuredHero.price)}
                  </span>
                  <button
                    onClick={(e) => handleQuickAdd(featuredHero, e)}
                    className="px-5 py-2.5 rounded-xl glass-button text-xs font-bold flex items-center gap-1.5"
                  >
                    {addedId === featuredHero.id ? <Check className="w-4 h-4" /> : <ShoppingBag className="w-4 h-4" />}
                    {addedId === featuredHero.id ? 'Added' : 'Instant Add'}
                  </button>
                </div>
              </GlassCard>
            </div>
          )}

          {/* Bento Item 2: Consumer Value Highlight 1 */}
          <div className="md:col-span-1">
            <GlassCard className="p-6 h-full flex flex-col justify-between space-y-4 bg-gradient-to-br from-red-950/40 to-zinc-900/60 border-red-500/20">
              <div className="space-y-2">
                <Award className="w-6 h-6 text-red-500" />
                <h3 className="text-base font-bold text-foreground">Crafted Precision</h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Titanium alloys, CNC frosted glass chassis, and audiophile soundstage drivers.
                </p>
              </div>

              <div className="pt-3 border-t border-zinc-800/80 text-[11px] text-red-400 font-semibold">
                Audiophile Grade Certified
              </div>
            </GlassCard>
          </div>

          {/* Bento Item 3: Consumer Value Highlight 2 */}
          <div className="md:col-span-1">
            <GlassCard className="p-6 h-full flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <Zap className="w-6 h-6 text-amber-400" />
                <h3 className="text-base font-bold text-foreground">Next-Gen Performance</h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  240Hz QD-OLED display response times and tri-mode low latency wireless connectivity.
                </p>
              </div>

              <div className="pt-3 border-t border-zinc-800/80 text-[11px] text-amber-400 font-semibold">
                0.03ms Ultra Response
              </div>
            </GlassCard>
          </div>

          {/* Bento Grid: Remaining Products */}
          {bentoItems.map((product) => {
            const img = product.images?.[0] || {
              r2Key: 'placeholder.jpg',
              cloudinaryUrl: getOptimizedImageUrl('products/cctv-bullet-1.jpg'),
              alt: product.name,
            };

            return (
              <div key={product.id} className="md:col-span-1">
                <GlassCard className="h-full p-5 flex flex-col justify-between space-y-4 group">
                  <Link href={`/products/${product.slug}`} className="block space-y-3">
                    <div className="aspect-square rounded-xl overflow-hidden bg-zinc-950 relative border border-white/10">
                      <CloudinaryImage
                        r2KeyOrUrl={img.cloudinaryUrl || img.r2Key}
                        alt={product.name}
                        width={600}
                        height={600}
                        className="group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-red-400 block mb-1">
                        {product.category}
                      </span>
                      <h3 className="font-bold text-sm text-foreground group-hover:text-red-400 transition-colors line-clamp-1">
                        {product.name}
                      </h3>
                      <p className="text-xs text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                        {product.description}
                      </p>
                    </div>
                  </Link>

                  <div className="flex justify-between items-center pt-3 border-t border-zinc-800">
                    <span className="font-bold text-sm text-foreground">{formatCurrency(product.price)}</span>
                    <button
                      onClick={(e) => handleQuickAdd(product, e)}
                      className="p-2 rounded-xl glass-button text-xs font-bold flex items-center gap-1"
                    >
                      {addedId === product.id ? <Check className="w-3.5 h-3.5" /> : <ShoppingBag className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </GlassCard>
              </div>
            );
          })}
        </div>
      </main>

      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        onProceedToCheckout={(items) => {
          setActiveCartItems(items);
          setCheckoutModalOpen(true);
        }}
      />

      <CheckoutModal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        cartItems={activeCartItems}
      />

      <Footer />
    </div>
  );
}
