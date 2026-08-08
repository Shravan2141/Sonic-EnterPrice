'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AmbientBackground } from '@/components/AmbientBackground';
import { OrderStatusTracker } from '@/components/OrderStatusTracker';
import { CartDrawer } from '@/components/CartDrawer';
import { Search, ArrowLeft, ShieldCheck, RefreshCw, Package } from 'lucide-react';
import { LiveOrderStatus } from '@/types';

async function fetchOrderStatusFromApi(orderId: string): Promise<LiveOrderStatus> {
  const res = await fetch(`/api/orders/${encodeURIComponent(orderId)}/status`);
  if (!res.ok) throw new Error('Failed to fetch order status');
  return res.json();
}

export default function UserOrdersPage() {
  const [orderIdInput, setOrderIdInput] = useState('');
  const [activeOrder, setActiveOrder] = useState<LiveOrderStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const fetchOrderStatus = async (id: string) => {
    if (!id.trim()) return;
    setLoading(true);
    try {
      const status = await fetchOrderStatusFromApi(id);
      setActiveOrder(status);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderIdInput.trim()) {
      fetchOrderStatus(orderIdInput);
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderIdInput.trim()) {
      fetchOrderStatus(orderIdInput.trim());
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between relative selection:bg-red-500/30 selection:text-white">
      <AmbientBackground />

      <Navbar onOpenCart={() => setCartDrawerOpen(true)} />

      <main className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full bg-red-950 text-red-400 border border-red-500/30">
                Customer Support
              </span>
              <span className="text-xs text-zinc-400 font-medium">Real-Time Delivery Tracking</span>
            </div>
            <h1 className="text-3xl font-black text-foreground mt-1">Order Delivery Tracker</h1>
          </div>

          <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-red-400 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Catalog
          </Link>
        </div>

        {/* Order ID Search Form */}
        <div className="glass-card p-6 border border-white/10 space-y-4">
          <h2 className="text-sm font-bold text-foreground uppercase tracking-wider flex items-center gap-2">
            <Package className="w-4 h-4 text-red-500" />
            Lookup Order ID
          </h2>

          <form onSubmit={handleSearch} className="flex gap-3 text-xs">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3 pointer-events-none" />
              <input
                type="text"
                required
                value={orderIdInput}
                onChange={(e) => setOrderIdInput(e.target.value)}
                placeholder="e.g. ORD-894201"
                className="w-full glass-input pl-10 pr-4 py-2.5 rounded-xl font-mono text-xs"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl glass-button text-xs font-bold flex items-center gap-1.5"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Track Order'}
            </button>
          </form>
        </div>

        {/* Live Order Tracker Component */}
        {activeOrder ? (
          <div className="glass-card p-6 border border-red-500/20 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-zinc-800 pb-4">
              <div>
                <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest block">
                  Active Tracking Number
                </span>
                <span className="text-xl font-black text-foreground font-mono">{activeOrder.trackingNumber}</span>
              </div>
              <div className="text-left sm:text-right">
                <span className="text-xs text-zinc-400 block">Recipient</span>
                <span className="text-xs font-bold text-foreground">{activeOrder.customerName}</span>
              </div>
            </div>

            <OrderStatusTracker orderId={activeOrder.orderId} />
          </div>
        ) : (
          <div className="glass-card p-8 border border-white/10 text-center text-zinc-400 space-y-2">
            <p className="text-sm font-semibold">No order record loaded.</p>
            <p className="text-xs">Enter your Sonic Order ID above to stream live delivery updates.</p>
          </div>
        )}
      </main>


      <CartDrawer
        isOpen={cartDrawerOpen}
        onClose={() => setCartDrawerOpen(false)}
        onProceedToCheckout={() => {}}
      />

      <Footer />
    </div>
  );
}
