'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UserSession,
  saveUserSession,
  DEFAULT_DEMO_USER,
  DEFAULT_ADMIN_USER,
} from '@/lib/auth/auth-session';
import { X, Lock, Sparkles, CheckCircle2, ShieldCheck } from 'lucide-react';

interface GoogleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GoogleAuthModal({ isOpen, onClose }: GoogleAuthModalProps) {
  const [customEmail, setCustomEmail] = useState('');
  const [customName, setCustomName] = useState('');
  const [isAdminLogin, setIsAdminLogin] = useState(false);

  const handleSelectDemoUser = () => {
    saveUserSession(DEFAULT_DEMO_USER);
    onClose();
  };

  const handleSelectAdminUser = () => {
    saveUserSession(DEFAULT_ADMIN_USER);
    onClose();
  };

  const handleCustomSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail.trim() || !customName.trim()) return;

    const firstName = customName.trim().split(' ')[0] || customName;

    const newSession: UserSession = {
      id: `user-google-${Date.now()}`,
      name: customName.trim(),
      firstName,
      email: customEmail.trim(),
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(customName)}`,
      role: isAdminLogin ? 'admin' : 'user',
      createdAt: new Date().toISOString(),
    };

    saveUserSession(newSession);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="relative w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-6 overflow-hidden text-foreground"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-500">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h3 className="font-extrabold text-base text-white">Sign In to Sonic Enterprise</h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Google Authentication Quick Button */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={handleSelectDemoUser}
                className="w-full py-3.5 px-4 rounded-2xl bg-white text-zinc-900 hover:bg-zinc-100 font-bold text-xs flex items-center justify-center gap-3 transition-all cursor-pointer shadow-lg group"
              >
                {/* Official Google G Logo SVG */}
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.24v3.13C3.26 21.3 7.37 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.25-.72-.38-1.49-.38-2.24s.13-1.52.38-2.24V6.63H1.24C.45 8.24 0 10.06 0 12s.45 3.76 1.24 5.37l4.04-3.13z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.37 0 3.26 2.7 1.24 6.63l4.04 3.13c.95-2.85 3.6-4.96 6.72-4.96z"
                  />
                </svg>
                Continue with Google (Rahul Sharma)
              </button>

              <button
                type="button"
                onClick={handleSelectAdminUser}
                className="w-full py-3 px-4 rounded-2xl bg-zinc-900 border border-zinc-800 hover:border-red-500/50 text-zinc-200 hover:text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-red-500" /> Sign In as Admin (Sonic Admin)
              </button>
            </div>

            <div className="flex items-center gap-3 text-zinc-600 text-xs my-2">
              <div className="flex-1 h-px bg-zinc-800" />
              <span>or custom Google account</span>
              <div className="flex-1 h-px bg-zinc-800" />
            </div>

            {/* Custom Account Form */}
            <form onSubmit={handleCustomSignIn} className="space-y-3 text-xs">
              <div>
                <label className="text-zinc-400 font-semibold block mb-1">Your Name</label>
                <input
                  type="text"
                  required
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Priya Patel"
                  className="w-full glass-input px-3.5 py-2.5 rounded-xl"
                />
              </div>

              <div>
                <label className="text-zinc-400 font-semibold block mb-1">Google Email Address</label>
                <input
                  type="email"
                  required
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  placeholder="priya.patel@gmail.com"
                  className="w-full glass-input px-3.5 py-2.5 rounded-xl"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  id="adminRoleCheck"
                  type="checkbox"
                  checked={isAdminLogin}
                  onChange={(e) => setIsAdminLogin(e.target.checked)}
                  className="w-4 h-4 accent-red-600 cursor-pointer"
                />
                <label htmlFor="adminRoleCheck" className="text-zinc-400 font-medium cursor-pointer">
                  Grant Admin Privileges to this account
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl glass-button text-xs font-bold shadow-lg shadow-red-600/30 cursor-pointer"
              >
                Sign In & Create Session
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
