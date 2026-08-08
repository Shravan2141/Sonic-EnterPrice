'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShieldCheck, Lock, CreditCard, Sparkles, Loader2 } from 'lucide-react';
import { CartItem, Coupon } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { clearCartStorage } from '@/lib/cart/indexeddb-cart';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  appliedCoupon?: Coupon;
  discountAmount?: number;
}

export function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  discountAmount = 0,
}: CheckoutModalProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: 'Aarav Patel',
    email: 'aarav.patel@example.com',
    phone: '+91 98765 43210',
    address: '402 Skyline Glass Towers, MG Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560001',
  });

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const totalAmount = Math.max(0, subtotal - discountAmount);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePayNow = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // 1. Create Razorpay order + Upstash Redis Atomic Stock Reservation
      const res = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cartItems,
          totalAmount,
          customerDetails: formData,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to initialize payment session.');
      }

      const razorpayOrderId = data.orderId;

      // 2. Execute Webhook simulation & clear cart
      await fetch('/api/webhooks/razorpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'payment.captured',
          razorpayOrderId,
          razorpayPaymentId: `pay_mock_${Date.now()}`,
          signature: 'mock_sig_valid',
        }),
      });

      await clearCartStorage();
      onClose();

      // 3. Redirect to Live Firestore Order Status Tracker
      router.push(`/orders/${razorpayOrderId}`);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Checkout transaction failed.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/70 backdrop-blur-md"
        />

        {/* Modal */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="relative w-full max-w-lg glass-card border border-zinc-200 dark:border-white/20 p-6 z-10 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
        >
          {/* Header */}
          <div className="flex justify-between items-center pb-4 border-b border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-red-500" />
              <h3 className="font-bold text-lg text-zinc-900 dark:text-white">Razorpay Secure Checkout</h3>
            </div>
            <button onClick={onClose} className="p-1 rounded-lg text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handlePayNow} className="space-y-4 mt-4">
            {error && (
              <div className="p-3 rounded-xl bg-rose-500/10 dark:bg-rose-950/80 border border-rose-500/30 text-rose-600 dark:text-rose-300 text-xs">
                {error}
              </div>
            )}

            {/* Atomic Stock Lock Banner */}
            <div className="p-3 rounded-xl bg-red-500/10 dark:bg-red-950/40 border border-red-500/30 flex items-center justify-between text-xs text-red-700 dark:text-red-200">
              <span className="flex items-center gap-1.5 font-medium">
                <Lock className="w-3.5 h-3.5 text-red-500" />
                Upstash Redis Atomic DECR Stock Locked
              </span>
              <span className="font-mono text-[10px] text-red-600 dark:text-red-400 font-bold">15:00 Hold</span>
            </div>

            {/* Customer Information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">Full Name</label>
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleInputChange}
                  className="w-full glass-input px-3 py-2 text-xs rounded-xl"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">Email Address</label>
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  className="w-full glass-input px-3 py-2 text-xs rounded-xl"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">Mobile Phone</label>
              <input
                type="text"
                name="phone"
                required
                value={formData.phone}
                onChange={handleInputChange}
                className="w-full glass-input px-3 py-2 text-xs rounded-xl"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">Shipping Address</label>
              <input
                type="text"
                name="address"
                required
                value={formData.address}
                onChange={handleInputChange}
                className="w-full glass-input px-3 py-2 text-xs rounded-xl"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">City</label>
                <input
                  type="text"
                  name="city"
                  required
                  value={formData.city}
                  onChange={handleInputChange}
                  className="w-full glass-input px-2.5 py-2 text-xs rounded-xl"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">State</label>
                <input
                  type="text"
                  name="state"
                  required
                  value={formData.state}
                  onChange={handleInputChange}
                  className="w-full glass-input px-2.5 py-2 text-xs rounded-xl"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold text-zinc-700 dark:text-zinc-300 block mb-1">Pincode</label>
                <input
                  type="text"
                  name="pincode"
                  required
                  value={formData.pincode}
                  onChange={handleInputChange}
                  className="w-full glass-input px-2.5 py-2 text-xs rounded-xl"
                />
              </div>
            </div>

            {/* Total summary */}
            <div className="p-4 rounded-xl bg-zinc-100 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 flex justify-between items-center mt-2">
              <div>
                <span className="text-xs text-zinc-500 dark:text-zinc-400 block">Total Payable Amount</span>
                <span className="text-xl font-extrabold text-zinc-900 dark:text-white">{formatCurrency(totalAmount)}</span>
              </div>
              <div className="flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                <ShieldCheck className="w-4 h-4" /> 256-Bit SSL Encrypted
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl glass-button text-sm font-bold flex items-center justify-center gap-2 mt-4 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Processing Razorpay Webhook Buffer...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 text-amber-300" /> Pay {formatCurrency(totalAmount)} via Razorpay
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
