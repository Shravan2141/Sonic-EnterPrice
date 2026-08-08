'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ShieldCheck, Award, Wrench, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';

export function ExploreBanner() {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-zinc-900 via-zinc-950 to-zinc-900 border border-zinc-800 p-8 sm:p-10 shadow-2xl text-white">
      {/* Decorative Gradient Glow Orbs */}
      <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-white/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-zinc-700/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Content */}
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-bold text-white">
            <Sparkles className="w-3.5 h-3.5" /> Certified Industrial Supply
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight">
            Enterprise Hardware & Security Solutions
          </h2>

          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-xl">
            Explore 100% genuine CCTV surveillance cameras, certified heavy platform scales, thermal receipt billing machines, and touchless AI facial biometric locks with nationwide installation & support.
          </p>

          {/* Highlights checklist */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              NABL Certified Calibration
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              3-Year On-Site Replacement
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              Same-Day Dispatch & Delivery
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              Free GST Billing & Invoicing
            </div>
          </div>

          <div className="pt-3">
            <Link href="/hardware-divisions">
              <motion.div
                whileTap={{ scale: 0.96 }}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl glass-button text-xs sm:text-sm font-bold shadow-lg shadow-black/50 cursor-pointer"
              >
                Explore Full Hardware Division <ArrowRight className="w-4 h-4" />
              </motion.div>
            </Link>
          </div>
        </div>

        {/* Right Stats & Highlights Box */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-2">
            <ShieldCheck className="w-6 h-6 text-white" />
            <div className="text-2xl font-black text-white">100%</div>
            <div className="text-[11px] text-zinc-400 font-semibold">Genuine Factory Direct Equipment</div>
          </div>

          <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-2">
            <Award className="w-6 h-6 text-zinc-200" />
            <div className="text-2xl font-black text-white">50,000+</div>
            <div className="text-[11px] text-zinc-400 font-semibold">Industrial Units Deployed</div>
          </div>

          <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-2">
            <Wrench className="w-6 h-6 text-emerald-400" />
            <div className="text-2xl font-black text-white">24 / 7</div>
            <div className="text-[11px] text-zinc-400 font-semibold">Technical Customer Support</div>
          </div>

          <div className="p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-2">
            <Sparkles className="w-6 h-6 text-zinc-300" />
            <div className="text-2xl font-black text-white">4.9 ★</div>
            <div className="text-[11px] text-zinc-400 font-semibold">Verified Client Rating</div>
          </div>
        </div>
      </div>
    </section>
  );
}
