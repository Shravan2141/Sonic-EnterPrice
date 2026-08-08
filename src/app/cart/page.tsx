'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CartItem, Coupon } from '@/types';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AmbientBackground } from '@/components/AmbientBackground';
import { CartDrawer } from '@/components/CartDrawer';
import { CheckoutModal } from '@/components/CheckoutModal';
import { getCartFromStorage, updateCartItemQuantity, removeFromCartStorage, clearCartStorage } from '@/lib/cart/indexeddb-cart';
import { formatCurrency } from '@/lib/utils';
import { CloudinaryImage } from '@/components/CloudinaryImage';
import { getOptimizedImageUrl } from '@/lib/cloudinary/image-pipeline';
import { ShoppingBag, ArrowLeft, Trash2, Plus, Minus, Tag, ShieldCheck, ArrowRight } from 'lucide-react';

export default function DedicatedCartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | undefined>(undefined);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponError, setCouponError] = useState('');

  const loadCart = async () => {
    const items = await getCartFromStorage();
    setCartItems(items);
  };

  useEffect(() => {
    loadCart();
    const handleCartEvent = () => loadCart();
    window.addEventListener('ecom-cart-update', handleCartEvent);
    return () => window.removeEventListener('ecom-cart-update', handleCartEvent);
  }, []);

  const handleUpdateQuantity = async (productId: string, currentQty: number, delta: number) => {
    const nextQty = currentQty + delta;
    const updated = await updateCartItemQuantity(productId, nextQty);
    setCartItems(updated);
  };

  const handleRemoveItem = async (productId: string) => {
    const updated = await removeFromCartStorage(productId);
    setCartItems(updated);
  };

  const handleClear = async () => {
    await clearCartStorage();
    setCartItems([]);
  };

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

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
        setCouponError(data.message || 'Invalid coupon code');
      }
    } catch (e) {
      setCouponError('Network error validating coupon');
    }
  };

  const totalAmount = Math.max(0, subtotal - discountAmount);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative">
      <AmbientBackground />

      <Navbar onOpenCart={() => setCartDrawerOpen(true)} />

      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-8">
        <div>
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white">
            <ArrowLeft className="w-4 h-4" /> Continue Shopping
          </Link>
        </div>

        <div className="flex justify-between items-center pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <ShoppingBag className="w-6 h-6 text-indigo-400" />
            <h1 className="text-2xl font-black text-white">Your Shopping Cart</h1>
          </div>
          {cartItems.length > 0 && (
            <button onClick={handleClear} className="text-xs text-rose-400 hover:text-rose-300 underline">
              Clear All Items
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <div className="glass-card p-12 text-center flex flex-col items-center justify-center space-y-4 my-8">
            <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-200">Your IndexedDB Cart is Empty</h2>
            <p className="text-xs text-slate-400 max-w-xs">
              Explore our glassmorphic catalog and add items with instant client persistence.
            </p>
            <Link href="/" className="px-6 py-2.5 rounded-xl glass-button text-xs font-bold">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Items List */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map(({ product, quantity }) => {
                const image = product.images?.[0] || {
                  r2Key: 'placeholder.jpg',
                  cloudinaryUrl: getOptimizedImageUrl('products/cctv-bullet-1.jpg'),
                  alt: product.name,
                };

                return (
                  <div
                    key={product.id}
                    className="glass-card p-5 border border-white/10 flex flex-col sm:flex-row gap-4 items-center justify-between"
                  >
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                      <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-950 flex-shrink-0">
                        <CloudinaryImage
                          r2KeyOrUrl={image.cloudinaryUrl || image.r2Key}
                          alt={product.name}
                          width={160}
                          height={160}
                        />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm text-white">{product.name}</h3>
                        <span className="text-xs text-indigo-300 font-bold block mt-1">
                          {formatCurrency(product.price)}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Stock: {product.stockCount} Available
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                      <div className="flex items-center border border-slate-700 rounded-xl bg-slate-950 px-2 py-1">
                        <button
                          onClick={() => handleUpdateQuantity(product.id, quantity, -1)}
                          className="p-1 text-slate-400 hover:text-white"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-bold text-slate-200">{quantity}</span>
                        <button
                          onClick={() => handleUpdateQuantity(product.id, quantity, 1)}
                          className="p-1 text-slate-400 hover:text-white"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-bold text-sm text-white min-w-[80px] text-right">
                        {formatCurrency(product.price * quantity)}
                      </span>

                      <button
                        onClick={() => handleRemoveItem(product.id)}
                        className="p-2 text-rose-400 hover:text-rose-300"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary */}
            <div className="glass-card p-6 border border-white/10 space-y-6 h-fit">
              <h3 className="font-bold text-base text-white border-b border-slate-800 pb-3">
                Order Summary
              </h3>

              {/* Coupon Box */}
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    placeholder="GLASS20 or AETHER1000"
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl glass-input uppercase font-mono"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white"
                >
                  Apply
                </button>
              </form>

              {couponError && <p className="text-xs text-rose-400">{couponError}</p>}
              {appliedCoupon && (
                <p className="text-xs text-emerald-400 font-semibold">
                  Coupon {appliedCoupon.code} Applied (-{formatCurrency(discountAmount)})
                </p>
              )}

              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount</span>
                    <span>-{formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span className="text-emerald-400">FREE Express</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-white pt-3 border-t border-slate-800">
                  <span>Total Amount</span>
                  <span className="text-indigo-400">{formatCurrency(totalAmount)}</span>
                </div>
              </div>

              <button
                onClick={() => setCheckoutModalOpen(true)}
                className="w-full py-3.5 rounded-xl glass-button text-sm font-bold flex items-center justify-center gap-2"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400 pt-2">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
                256-Bit SSL Encrypted & Bank-Grade Security
              </div>
            </div>
          </div>
        )}
      </main>

      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        onProceedToCheckout={() => setCheckoutModalOpen(true)}
      />

      <CheckoutModal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        cartItems={cartItems}
        appliedCoupon={appliedCoupon}
        discountAmount={discountAmount}
      />

      <Footer />
    </div>
  );
}
