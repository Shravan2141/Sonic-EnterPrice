'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AmbientBackground } from '@/components/AmbientBackground';
import { GlassCard } from '@/components/ui/glass-card';
import { Lock, ArrowRight } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push('/admin');
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col justify-between relative selection:bg-red-500/30 selection:text-white">
      <AmbientBackground />

      <Navbar onOpenCart={() => {}} />

      <main className="relative z-10 flex-1 max-w-md w-full mx-auto px-4 pt-32 pb-20 flex items-center justify-center">
        <GlassCard className="w-full p-8 space-y-6 border-red-500/20">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-red-950/80 border border-red-500/40 mx-auto flex items-center justify-center text-red-500">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-foreground">Sonic Enterprise Portal</h1>
            <p className="text-xs text-zinc-400">Enter credentials to access administrative dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="text-zinc-300 font-semibold block mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sonicenterprise.com"
                className="w-full glass-input px-3.5 py-2.5 rounded-xl"
              />
            </div>

            <div>
              <label className="text-zinc-300 font-semibold block mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full glass-input px-3.5 py-2.5 rounded-xl"
              />
            </div>

            <button type="submit" className="w-full py-3.5 rounded-xl glass-button text-xs font-bold flex items-center justify-center gap-2">
              Sign In to Management Console <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center text-[11px] text-zinc-400 pt-2 border-t border-zinc-800">
            Protected by Sonic Enterprise Security Protocols
          </div>
        </GlassCard>
      </main>

      <Footer />
    </div>
  );
}
