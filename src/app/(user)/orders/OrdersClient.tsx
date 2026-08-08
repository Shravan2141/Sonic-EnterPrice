'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FinancialOrder } from '@/types/database.types';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AmbientBackground } from '@/components/AmbientBackground';
import { GlassCard } from '@/components/ui/glass-card';
import { CartDrawer } from '@/components/CartDrawer';
import { formatCurrency } from '@/lib/utils';
import { PackageCheck, ArrowRight, ShieldCheck } from 'lucide-react';

interface OrdersClientProps {
  initialOrders: FinancialOrder[];
}

export default function OrdersClient({ initialOrders }: OrdersClientProps) {
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between relative">
      <AmbientBackground />

      <Navbar onOpenCart={() => setCartDrawerOpen(true)} />

      <main className="relative z-10 flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 space-y-8">
        <div className="flex justify-between items-center pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <PackageCheck className="w-6 h-6 text-indigo-400" />
            <h1 className="text-2xl font-black text-white">Your Glass Orders</h1>
          </div>

          <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
            <ShieldCheck className="w-4 h-4" /> Supabase PgBouncer Ledger
          </span>
        </div>

        <div className="space-y-4">
          {initialOrders.length === 0 ? (
            <GlassCard className="p-8 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-300">No active orders placed yet.</p>
              <Link href="/" className="inline-block px-5 py-2 rounded-xl glass-button text-xs font-bold">
                Start Shopping
              </Link>
            </GlassCard>
          ) : (
            initialOrders.map((order) => (
              <GlassCard key={order.id} className="p-6 space-y-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] font-mono text-indigo-300 block">ID: {order.id}</span>
                    <h3 className="font-bold text-white text-sm">Placed on {new Date(order.createdAt).toLocaleDateString()}</h3>
                  </div>

                  <div className="text-right">
                    <span className="font-black text-lg text-white">{formatCurrency(order.totalAmount)}</span>
                    <span className="text-[10px] text-emerald-400 block font-semibold">{order.paymentStatus}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-400">{order.items.length} item(s) • Razorpay Verified</span>
                  <Link
                    href={`/orders/${order.id}`}
                    className="text-indigo-400 hover:text-white font-semibold flex items-center gap-1"
                  >
                    Track Live Delivery Status <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </GlassCard>
            ))
          )}
        </div>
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
