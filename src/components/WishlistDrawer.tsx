'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, ShoppingBag, Trash2, ArrowRight, ShieldCheck, Check } from 'lucide-react';
import { Product } from '@/types';
import { getWishlistFromStorage, removeFromWishlistStorage } from '@/lib/cart/wishlist';
import { addToCartStorage } from '@/lib/cart/indexeddb-cart';
import { formatCurrency } from '@/lib/utils';
import Link from 'next/link';
import { getOptimizedImageUrl } from '@/lib/cloudinary/image-pipeline';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenCart?: () => void;
}

export function WishlistDrawer({ isOpen, onClose, onOpenCart }: WishlistDrawerProps) {
  const [wishlistItems, setWishlistItems] = useState<Product[]>([]);
  const [addedIds, setAddedIds] = useState<Record<string, boolean>>({});

  const refreshWishlist = async () => {
    const items = await getWishlistFromStorage();
    setWishlistItems(items);
  };

  useEffect(() => {
    if (isOpen) {
      refreshWishlist();
    }
  }, [isOpen]);

  useEffect(() => {
    const handleWishlistUpdate = () => refreshWishlist();
    window.addEventListener('ecom-wishlist-update', handleWishlistUpdate);
    return () => window.removeEventListener('ecom-wishlist-update', handleWishlistUpdate);
  }, []);

  const handleRemoveItem = async (id: string) => {
    const updated = await removeFromWishlistStorage(id);
    setWishlistItems(updated);
  };

  const handleAddToCart = async (product: Product) => {
    await addToCartStorage(product, 1);
    setAddedIds((prev) => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedIds((prev) => ({ ...prev, [product.id]: false }));
    }, 1500);
    if (onOpenCart) onOpenCart();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Dark Overlay Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Slide-over Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md glass-drawer z-50 flex flex-col justify-between shadow-2xl"
          >
            {/* Drawer Header */}
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-red-500/10 dark:bg-red-950/80 border border-red-500/30 flex items-center justify-center text-red-600 dark:text-red-400">
                  <Heart className="w-5 h-5 fill-current" />
                </div>
                <div>
                  <h2 className="font-extrabold text-base text-zinc-900 dark:text-white">Your Saved Wishlist</h2>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {wishlistItems.length} saved hardware item{wishlistItems.length === 1 ? '' : 's'}
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 rounded-xl text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer"
                aria-label="Close Wishlist"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Wishlist Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {wishlistItems.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="w-16 h-16 rounded-full bg-red-500/10 dark:bg-red-950/60 border border-red-500/30 flex items-center justify-center mx-auto text-red-500">
                    <Heart className="w-8 h-8" />
                  </div>
                  <h3 className="font-bold text-base text-zinc-900 dark:text-white">Your Wishlist is Empty</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs mx-auto">
                    Save 4K CCTV cameras, weighing scales, and biometric locks to your wishlist for fast access.
                  </p>
                  <button
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-xl glass-button text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    Browse Catalog <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                wishlistItems.map((product) => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="p-4 rounded-2xl bg-white/70 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 flex gap-4 items-center justify-between shadow-sm"
                  >
                    <Link
                      href={`/products/${product.slug}`}
                      onClick={onClose}
                      className="w-16 h-16 rounded-xl overflow-hidden bg-zinc-900 shrink-0 border border-zinc-800 relative block"
                    >
                      <img
                        src={product.images?.[0]?.cloudinaryUrl || (product as any).imageUrl || getOptimizedImageUrl('products/cctv-bullet-1.jpg')}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 space-y-1">
                      <span className="text-[9px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400 block truncate">
                        {product.category}
                      </span>
                      <Link
                        href={`/products/${product.slug}`}
                        onClick={onClose}
                        className="font-bold text-xs text-zinc-900 dark:text-zinc-100 hover:text-red-500 truncate block"
                      >
                        {product.name}
                      </Link>
                      <div className="flex items-center gap-2">
                        <span className="font-black text-sm text-zinc-900 dark:text-white">
                          {formatCurrency(product.price)}
                        </span>
                        {product.originalPrice && product.originalPrice > product.price && (
                          <span className="text-[10px] text-zinc-400 line-through">
                            {formatCurrency(product.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 shrink-0 items-end">
                      <button
                        onClick={() => handleAddToCart(product)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                          addedIds[product.id]
                            ? 'bg-emerald-600 text-white'
                            : 'bg-red-600 hover:bg-red-500 text-white shadow-sm shadow-red-600/30'
                        }`}
                      >
                        {addedIds[product.id] ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Added
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="w-3.5 h-3.5" /> Add
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleRemoveItem(product.id)}
                        className="text-[10px] text-zinc-400 hover:text-red-500 flex items-center gap-1 transition-colors cursor-pointer"
                        title="Remove from wishlist"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer Summary */}
            {wishlistItems.length > 0 && (
              <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/80 space-y-3">
                <div className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  Prices & availability saved to local session
                </div>
                <button
                  onClick={() => {
                    onClose();
                    if (onOpenCart) onOpenCart();
                  }}
                  className="w-full py-3 rounded-xl glass-button text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" /> Move to Cart & Checkout
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
