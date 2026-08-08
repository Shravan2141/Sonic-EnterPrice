'use client';

import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Sparkles, Send, Lock, RefreshCw, Truck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-zinc-200 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-950/90 backdrop-blur-2xl mt-24 text-zinc-700 dark:text-zinc-300">
      {/* Top Value Proposition Bar */}
      <div className="border-b border-zinc-200 dark:border-zinc-800/60 bg-zinc-100/60 dark:bg-zinc-900/40 py-8">
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 dark:bg-red-950/80 border border-red-500/30 flex items-center justify-center text-red-600 dark:text-red-500 shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Free Dispatch & Shipping</h4>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">On all orders across India</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 dark:bg-red-950/80 border border-red-500/30 flex items-center justify-center text-red-600 dark:text-red-400 shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white">3-Year Official Warranty</h4>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Full replacement cover on products</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 dark:bg-amber-950/80 border border-amber-500/30 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white">On-Site Setup Support</h4>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Installation assistance & guidance</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800/80 shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-red-500/10 dark:bg-red-950/80 border border-red-500/30 flex items-center justify-center text-red-600 dark:text-red-500 shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Encrypted Checkout</h4>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">256-Bit SSL Security Protection</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links & Newsletter */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mx-auto py-16">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10">
          {/* Col 1 & 2: Brand & Newsletter */}
          <div className="md:col-span-2 space-y-5">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-red-600 via-rose-600 to-red-400 p-[2px] shadow-lg shadow-red-600/30">
                <div className="w-full h-full bg-zinc-950 rounded-[10px] flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-red-500" />
                </div>
              </div>
              <span className="font-extrabold text-xl tracking-tight text-zinc-900 dark:text-white">
                SONIC<span className="text-red-500">.</span>ENTERPRISE
              </span>
            </div>

            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-sm">
              Leading manufacturer & distributor of 4K IP CCTV surveillance cameras, digital electronic weighing scales, heavy industrial crane scales, and biometric attendance systems.
            </p>

            {/* Newsletter */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-semibold text-zinc-800 dark:text-zinc-200 block">
                Subscribe for Product Catalog & Corporate Discounts
              </label>
              <form onSubmit={(e) => e.preventDefault()} className="flex gap-2 max-w-sm">
                <input
                  type="email"
                  placeholder="Enter company email address"
                  className="glass-input px-3.5 py-2.5 text-xs rounded-xl flex-1 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl glass-button text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  Subscribe <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>

          {/* Col 3: Product Categories */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              Product Categories
            </h4>
            <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <li>
                <Link href="/" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
                  4K IP & Bullet CCTV Cameras
                </Link>
              </li>
              <li>
                <Link href="/" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
                  360° PTZ Wireless Domes
                </Link>
              </li>
              <li>
                <Link href="/" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
                  Heavy Industrial Weighing Scales
                </Link>
              </li>
              <li>
                <Link href="/" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
                  Barcode Billing Counter Scales
                </Link>
              </li>
              <li>
                <Link href="/" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
                  Biometric Facial & Fingerprint Locks
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Customer Support */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              Customer Care
            </h4>
            <ul className="space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <li>
                <Link href="/orders" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
                  Track Delivery Status
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <span className="hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer">
                  Warranty & Calibration
                </span>
              </li>
              <li>
                <span className="hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer">
                  Bulk Order Quotation
                </span>
              </li>
              <li>
                <span className="hover:text-red-600 dark:hover:text-red-400 transition-colors cursor-pointer">
                  Contact Sales Team
                </span>
              </li>
            </ul>
          </div>

          {/* Col 5: Payment Methods */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              Secure Payments
            </h4>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              We accept all major corporate credit cards, UPI, net banking, and EMI payments securely.
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-[10px] font-bold text-red-600 dark:text-red-400">
                UPI / GPay
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-[10px] font-bold text-red-600 dark:text-red-400">
                Visa / Mastercard
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 font-mono text-[10px] font-bold text-red-600 dark:text-red-400">
                NEFT / RTGS
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="border-t border-zinc-200 dark:border-zinc-800/80 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center text-xs text-zinc-500 dark:text-zinc-400 gap-4">
          <p>© 2026 Sonic Enterprise. Security & Weighing Systems. All rights reserved.</p>
          <div className="flex gap-6 text-zinc-500 dark:text-zinc-400">
            <span className="hover:text-red-600 dark:hover:text-red-400 cursor-pointer">Privacy Policy</span>
            <span className="hover:text-red-600 dark:hover:text-red-400 cursor-pointer">Terms of Service</span>
            <span className="hover:text-red-600 dark:hover:text-red-400 cursor-pointer">Warranty Policy</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
