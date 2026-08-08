'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, ShieldAlert } from 'lucide-react';
import { CartItem, Coupon } from '@/types';
import { getCartFromStorage, updateCartItemQuantity, removeFromCartStorage } from '@/lib/cart/indexeddb-cart';
import { formatCurrency } from '@/lib/utils';
import { CloudinaryImage } from './CloudinaryImage';
import { getOptimizedImageUrl } from '@/lib/cloudinary/image-pipeline';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onProceedToCheckout: (cartItems: CartItem[], appliedCoupon?: Coupon, discount?: number) => void;
}

export function CartDrawer({ isOpen, onClose, onProceedToCheckout }: CartDrawerProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  const loadCart = async () => {
    const items = await getCartFromStorage();
    setCartItems(items);
  };

  useEffect(() => {
    if (isOpen) {
      loadCart();
    }
    const handleCartEvent = () => loadCart();
    window.addEventListener('ecom-cart-update', handleCartEvent);
    return () => window.removeEventListener('ecom-cart-update', handleCartEvent);
  }, [isOpen]);

  const handleUpdateQuantity = async (productId: string, currentQty: number, delta: number) => {
    const nextQty = currentQty + delta;
    const updated = await updateCartItemQuantity(productId, nextQty);
    setCartItems(updated);
  };

  const handleRemoveItem = async (productId: string) => {
    const updated = await removeFromCartStorage(productId);
    setCartItems(updated);
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    setIsValidatingCoupon(true);
    setCouponError('');

    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponCode, cartSubtotal: subtotal }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setAppliedCoupon(data.coupon);
        setDiscountAmount(data.discountAmount);
        setCouponError('');
      } else {
        setCouponError(data.message || 'Invalid promo code');
        setAppliedCoupon(null);
        setDiscountAmount(0);
      }
    } catch (err) {
      setCouponError('Network error validating coupon');
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const finalTotal = Math.max(0, subtotal - discountAmount);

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

          {/* Glass Drawer Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-full max-w-md glass-drawer z-50 flex flex-col justify-between shadow-2xl"
          >
            {/* Header */}
            <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-red-500" />
                <h2 className="font-bold text-lg text-zinc-900 dark:text-white">Shopping Cart</h2>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors cursor-pointer"
                aria-label="Close cart drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-zinc-500 space-y-3">
                  <div className="w-16 h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-400">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Your cart is empty.</p>
                  <p className="text-xs max-w-xs text-zinc-500">
                    Items added are saved locally in your browser IndexedDB store.
                  </p>
                </div>
              ) : (
                cartItems.map(({ product, quantity }) => {
                  const image = product.images?.[0] || {
                    r2Key: 'placeholder.jpg',
                    cloudinaryUrl: getOptimizedImageUrl('products/cctv-bullet-1.jpg'),
                    alt: product.name,
                  };

                  return (
                    <motion.div
                      layout
                      key={product.id}
                      className="p-4 rounded-xl bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 flex gap-4 items-center"
                    >
                      <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-200 dark:bg-zinc-950">
                        <CloudinaryImage
                          r2KeyOrUrl={image.cloudinaryUrl || image.r2Key}
                          alt={product.name}
                          width={120}
                          height={120}
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">{product.name}</h4>
                        <div className="text-xs text-red-600 dark:text-red-400 font-bold mt-0.5">
                          {formatCurrency(product.price)}
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex items-center border border-zinc-200 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-950">
                            <button
                              onClick={() => handleUpdateQuantity(product.id, quantity, -1)}
                              className="p-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-bold text-zinc-800 dark:text-zinc-200">{quantity}</span>
                            <button
                              onClick={() => handleUpdateQuantity(product.id, quantity, 1)}
                              className="p-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            onClick={() => handleRemoveItem(product.id)}
                            className="p-1 text-rose-500 hover:text-rose-600 dark:text-rose-400 dark:hover:text-rose-300 ml-auto cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Footer Summary & Coupon */}
            {cartItems.length > 0 && (
              <div className="p-6 border-t border-zinc-200 dark:border-zinc-800 bg-white/90 dark:bg-zinc-950/80 space-y-4">
                {/* Coupon Input Form */}
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5 pointer-events-none" />
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Try GLASS20 or SONIC1000"
                      className="w-full pl-9 pr-3 py-2 text-xs rounded-xl glass-input uppercase font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isValidatingCoupon}
                    className="px-3 py-2 text-xs font-semibold rounded-xl bg-red-600 hover:bg-red-500 text-white transition-colors cursor-pointer"
                  >
                    {isValidatingCoupon ? 'Checking...' : 'Apply'}
                  </button>
                </form>

                {couponError && (
                  <p className="text-[11px] text-rose-500 dark:text-rose-400 flex items-center gap-1">
                    <ShieldAlert className="w-3 h-3" /> {couponError}
                  </p>
                )}

                {appliedCoupon && (
                  <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center justify-between">
                    <span>Code {appliedCoupon.code} Applied!</span>
                    <span>-{formatCurrency(discountAmount)}</span>
                  </p>
                )}

                {/* Subtotal breakdown */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                    <span>Subtotal</span>
                    <span className="text-zinc-800 dark:text-zinc-200">{formatCurrency(subtotal)}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                      <span>Promotional Discount</span>
                      <span>-{formatCurrency(discountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-zinc-500 dark:text-zinc-400">
                    <span>Estimated Tax (GST Included)</span>
                    <span className="text-zinc-800 dark:text-zinc-200">₹0</span>
                  </div>
                  <div className="flex justify-between text-base font-bold text-zinc-900 dark:text-white pt-2 border-t border-zinc-200 dark:border-zinc-800">
                    <span>Total Payable</span>
                    <span className="text-red-600 dark:text-red-400">{formatCurrency(finalTotal)}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    onClose();
                    onProceedToCheckout(cartItems, appliedCoupon || undefined, discountAmount);
                  }}
                  className="w-full py-3 rounded-xl glass-button text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  Proceed to Razorpay Checkout <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
