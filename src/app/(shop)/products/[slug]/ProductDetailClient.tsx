'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Product, ProductReview, CartItem, Coupon } from '@/types';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AmbientBackground } from '@/components/AmbientBackground';
import { ImageMagnifierLightbox } from '@/components/ImageMagnifierLightbox';
import { WishlistButton } from '@/components/WishlistButton';
import { ReviewForm } from '@/components/ReviewForm';
import { ProductCard } from '@/components/ProductCard';
import { CartDrawer } from '@/components/CartDrawer';
import { CheckoutModal } from '@/components/CheckoutModal';
import { formatCurrency } from '@/lib/utils';
import { getOptimizedImageUrl } from '@/lib/cloudinary/image-pipeline';
import { addToCartStorage } from '@/lib/cart/indexeddb-cart';
import { MOCK_REVIEWS } from '@/lib/db/firestore';
import {
  Star,
  ShoppingBag,
  Check,
  ShieldCheck,
  Truck,
  RefreshCw,
  ArrowLeft,
  Zap,
  Award,
  Share2,
  Building2,
} from 'lucide-react';
import { motion } from 'framer-motion';

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

export default function ProductDetailClient({
  product,
  relatedProducts,
}: ProductDetailClientProps) {
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [activeCartItems, setActiveCartItems] = useState<CartItem[]>([]);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | undefined>(undefined);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [reviews, setReviews] = useState<ProductReview[]>(
    MOCK_REVIEWS.filter((r) => r.productId === product.id)
  );

  const images = product.images.length > 0 ? product.images : [
    {
      r2Key: 'products/placeholder.jpg',
      cloudinaryUrl: getOptimizedImageUrl('products/cctv-bullet-1.jpg'),
      alt: product.name,
    },
  ];

  const currentImage = images[selectedImageIndex] || images[0];

  const handleAddToCart = async () => {
    await addToCartStorage(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
    setCartDrawerOpen(true);
  };

  const handleReviewSubmitted = () => {
    // Refresh local reviews list
    const newRev: ProductReview = {
      id: `rev-${Date.now()}`,
      productId: product.id,
      userName: 'Verified Customer',
      rating: 5,
      comment: 'Review added successfully! Verified purchase recorded.',
      createdAt: new Date().toISOString(),
      verifiedPurchase: true,
    };
    setReviews([newRev, ...reviews]);
  };

  const handleProceedToCheckout = (items: CartItem[], coupon?: Coupon, discount = 0) => {
    setActiveCartItems(items);
    setAppliedCoupon(coupon);
    setDiscountAmount(discount);
    setCheckoutModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between relative selection:bg-zinc-800 selection:text-white dark:selection:bg-white dark:selection:text-zinc-950">
      <AmbientBackground />

      <Navbar onOpenCart={() => setCartDrawerOpen(true)} />

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-16">
        {/* Breadcrumb & Navigation */}
        <div className="flex items-center justify-between text-xs text-zinc-400">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold hover:text-zinc-900 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Storefront
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-zinc-600">Category /</span>
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">{product.category}</span>
          </div>
        </div>

        {/* Product Main Showcase Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Left Column: Image Gallery with Hover Magnifier & Fullscreen Lightbox */}
          <div className="space-y-4 relative">
            <div className="absolute top-4 right-4 z-40">
              <WishlistButton product={product} size="lg" />
            </div>

            <ImageMagnifierLightbox
              images={images}
              selectedIndex={selectedImageIndex}
              onSelectIndex={setSelectedImageIndex}
              productName={product.name}
            />
          </div>

          {/* Right Column: Product Metadata & Purchasing Controls */}
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 flex-wrap">
                {/* Brand Badge */}
                <span className="px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 rounded-full flex items-center gap-1">
                  <Building2 className="w-3 h-3 text-zinc-400" />
                  <span>Brand: {product.brand || 'SonicTech'}</span>
                </span>

                <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200 dark:border-zinc-700/80 text-zinc-800 dark:text-zinc-200 rounded-full">
                  {product.category}
                </span>
                {product.isFeatured && (
                  <span className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 rounded-full flex items-center gap-1">
                    <Zap className="w-3 h-3" /> Flagship
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl font-black text-foreground leading-tight">
                {product.name}
              </h1>

              {/* Rating Summary */}
              <div className="flex items-center gap-3 pt-1">
                <div className="flex items-center text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span className="ml-1 text-sm font-bold text-foreground">{product.rating}</span>
                </div>
                <span className="text-xs text-zinc-400">({product.reviewCount} Verified Customer Reviews)</span>
              </div>
            </div>

            {/* Price Box */}
            <div className="p-4 rounded-2xl glass-card border border-red-500/20 flex items-baseline justify-between">
              <div>
                <span className="text-3xl font-black text-foreground">
                  {formatCurrency(product.price)}
                </span>
                {product.originalPrice && product.originalPrice > product.price && (
                  <span className="ml-3 text-sm text-zinc-500 line-through font-medium">
                    {formatCurrency(product.originalPrice)}
                  </span>
                )}
              </div>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-950/50 px-2.5 py-1 rounded-lg border border-emerald-500/30">
                Save {formatCurrency((product.originalPrice || product.price) - product.price)}
              </span>
            </div>

            <p className="text-sm text-zinc-300 leading-relaxed">
              {product.description}
            </p>

            {/* Quantity Selector & Main CTA Button */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-4">
                <div className="flex items-center rounded-xl glass-input p-1">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-zinc-400 hover:text-foreground hover:bg-zinc-800"
                  >
                    -
                  </button>
                  <span className="w-10 text-center font-bold text-sm text-foreground">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stockCount, quantity + 1))}
                    className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-zinc-400 hover:text-foreground hover:bg-zinc-800"
                  >
                    +
                  </button>
                </div>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={handleAddToCart}
                  disabled={!product.inStock || product.stockCount <= 0}
                  className={`flex-1 py-3.5 rounded-xl text-sm font-extrabold transition-all shadow-lg flex items-center justify-center gap-2 ${
                    added ? 'bg-emerald-600 text-white' : 'glass-button'
                  }`}
                >
                  {added ? (
                    <>
                      <Check className="w-5 h-5" /> Added to Bag
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="w-5 h-5" /> Add to Shopping Bag
                    </>
                  )}
                </motion.button>
              </div>
            </div>

            {/* Consumer Value Guarantees */}
            <div className="grid grid-cols-3 gap-3 pt-4 text-xs">
              <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center gap-2">
                <Truck className="w-4 h-4 text-red-400 flex-shrink-0" />
                <span className="text-zinc-300 font-semibold text-[11px]">Free Shipping</span>
              </div>
              <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span className="text-zinc-300 font-semibold text-[11px]">2-Yr Warranty</span>
              </div>
              <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span className="text-zinc-300 font-semibold text-[11px]">Razorpay Safe</span>
              </div>
            </div>
          </div>
        </div>

        {/* Specifications Table Section */}
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-foreground uppercase tracking-wider flex items-center gap-2">
            <Zap className="w-5 h-5 text-red-500" /> Technical Specifications
          </h2>

          <div className="glass-card overflow-hidden border border-white/10 rounded-2xl">
            <div className="divide-y divide-zinc-800/80">
              {Object.entries(product.specifications || {}).map(([key, val], idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 p-4 text-xs hover:bg-zinc-900/40 transition-colors">
                  <span className="font-bold text-red-400 sm:col-span-1">{key}</span>
                  <span className="text-zinc-300 sm:col-span-2 font-mono">{val}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Customer Reviews & Feedback Section */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left 2 Cols: Customer Reviews List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-extrabold text-foreground uppercase tracking-wider">
                Customer Reviews ({reviews.length})
              </h2>
            </div>

            <div className="space-y-4">
              {reviews.length === 0 ? (
                <div className="glass-card p-8 border border-white/10 text-center text-zinc-400 text-xs space-y-1">
                  <p className="font-semibold text-zinc-300">No customer reviews yet.</p>
                  <p className="text-[11px] text-zinc-500">Purchased this equipment? Share your feedback below.</p>
                </div>
              ) : (
                reviews.map((rev) => (
                  <div key={rev.id} className="glass-card p-5 border border-white/10 space-y-2">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-foreground">{rev.userName}</span>
                        {rev.verifiedPurchase && (
                          <span className="px-2 py-0.5 text-[9px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-500/30 rounded-full">
                            VERIFIED PURCHASE
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-zinc-500 font-mono">
                        {new Date(rev.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="flex items-center text-amber-400">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                      ))}
                    </div>

                    <p className="text-xs text-zinc-300 leading-relaxed">{rev.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right Col: Write Review Form */}
          <div className="lg:col-span-1">
            <ReviewForm productId={product.id} onReviewSubmitted={handleReviewSubmitted} />
          </div>
        </section>

        {/* Related Products Carousel Section */}
        {relatedProducts.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-xl font-extrabold text-foreground uppercase tracking-wider">
              You Might Also Like
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} product={rel} onOpenCart={() => setCartDrawerOpen(true)} />
              ))}
            </div>
          </section>
        )}
      </main>

      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        onProceedToCheckout={handleProceedToCheckout}
      />

      <CheckoutModal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        cartItems={activeCartItems}
        appliedCoupon={appliedCoupon}
        discountAmount={discountAmount}
      />

      <Footer />
    </div>
  );
}
